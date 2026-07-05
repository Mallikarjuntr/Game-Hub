import * as dynamodb from "@aws-sdk/client-dynamodb";
import * as ddb from "@aws-sdk/lib-dynamodb";
const docClient = new dynamodb.DynamoDBClient();
const ddbDocClient = ddb.DynamoDBDocumentClient.from(docClient, {
  marshallOptions: {
    removeUndefinedValues: true,
  },
});

import {
  AdminCreateUserCommand,
  AdminDeleteUserCommand,
  AdminDisableUserCommand,
  AdminEnableUserCommand,
  CognitoIdentityProviderClient,
} from "@aws-sdk/client-cognito-identity-provider"; // ES Modules import
const cognitoClient = new CognitoIdentityProviderClient();

import crypto from "crypto";

//=================================== DYNAMODB INBUILT FUNCTIONS ================================//
const insert_dynamo = async (params) => {
  try {
    await ddbDocClient.send(
      new ddb.PutCommand({ ...params, removeUndefinedValues: true })
    );
    return "SUCCESS";
  } catch (err) {
    console.log(params, err);
    throw new Error(err);
  }
};

const query_dynamo = async (params) => {
  try {
    const results = await ddbDocClient.send(new ddb.QueryCommand(params));
    return results;
  } catch (err) {
    console.log(params);
    console.error(err);
  }
};

const scan_dynamo = async (params) => {
  try {
    const results = await ddbDocClient.send(new ddb.ScanCommand(params));
    return results;
  } catch (err) {
    console.log(params);
    console.error(err);
  }
};

const query_all_dynamo = async (params) => {
  try {
    let data = { Items: [], Count: 0 };
    const query_dynamo = async (table_params) => {
      let table_data = await ddbDocClient.send(new ddb.QueryCommand(params));
      if (table_data.Count > 0 || table_data.LastEvaluatedKey != undefined) {
        data.Count += table_data.Count;
        data.Items = data.Items.concat(table_data.Items);

        if (
          table_data.LastEvaluatedKey != undefined ||
          table_data.LastEvaluatedKey != null
        ) {
          table_params.ExclusiveStartKey = table_data.LastEvaluatedKey;
          return await query_dynamo(table_params);
        } else {
          return data;
        }
      } else {
        return data;
      }
    };
    return await query_dynamo(params);
  } catch (err) {
    console.log(params, err);
    throw new Error(err);
  }
};

const update_dynamo = async (params) => {
  try {
    const results = await ddbDocClient.send(new ddb.UpdateCommand(params));
    return results;
  } catch (err) {
    console.log(params, err);
    throw new Error(err);
  }
};

const delete_dynamo = async (params) => {
  try {
    await ddbDocClient.send(new ddb.DeleteCommand(params));
    return "SUCCESS";
  } catch (err) {
    console.log(params, err);
    throw new Error(err);
  }
};

//================== COGNITO COMMANDS ===============//

const create_cognito = async (params) => {
  console.log("Params", params);
  try {
    const command = new AdminCreateUserCommand(params);
    await cognitoClient.send(command);
  } catch (err) {
    console.log(err);
    return "Erorr";
  }
};

const delete_cognito = async (params) => {
  try {
    const command = new AdminDeleteUserCommand(params);
    await cognitoClient.send(command);
  } catch (err) {
    console.log(err);
    return "Erorr";
  }
};

const disable_cognitoUser = async (params) => {
  //console.log("email_Id",event);
  const command = new AdminDisableUserCommand(params);
  try {
    await cognitoClient.send(command);
  } catch (err) {
    console.log("The Error is:", err);
    throw new Error(err);
  }
};

const enable_cognitoUser = async (params) => {
  console.log("EnableCognitoUserParams", params);
  const command = new AdminEnableUserCommand(params);
  try {
    await cognitoClient.send(command);
  } catch (err) {
    console.log("The Error is:", err);
    throw new Error(err);
  }
};

function generateUniqueCode() {
  let code = "";
  while (code.length < 10) {
    code += crypto
      .randomBytes(6)
      .toString("base64")
      .replace(/[^A-Z0-9]/gi, "")
      .toUpperCase();
  }
  return code.slice(0, 10);
}

//================== Razar Pay ======//

import Razorpay from "razorpay";
const razorpay = new Razorpay({
  key_id: "rzp_test_tvmTA1SBq15bpj",
  key_secret: "vJXIdRzaIvP4ilcF9K0I5Jpt",
});

const generateOrderID = async (event) => {
  try {
    const order = await razorpay.orders.create({
      amount: event.amount * 100,
      currency: event.currency,
      receipt: "receipt_" + Date.now(),
    });
    return {
      Status: "Success",
      OrderID: order.id,
      RazorpayOrderDetails: order,
    };
  } catch (err) {
    console.error("Error generating order:", err);

    throw new Error("Error while generating orderID", err);
  }
};

//==========Dashboard Functions====//

const updateDashboard = async (event) => {
  let UpdateExpression = "SET ";
  let ExpressionAttributeValues = {};
  for (const field in event) {
    if (
      field == "total_users" ||
      field == "total_admins" ||
      field == "total_cafe_crew" ||
      field == "total_centers" ||
      field == "total_devices" ||
      field == "total_games" ||
      field == "total_locations" ||
      field == "total_gamers" ||
      field == "total_revenue" ||
      field == "total_bookings"
    ) {
      UpdateExpression += `${field} = :${field},`;
      ExpressionAttributeValues[":" + field] = event[field];
    }
  }
  UpdateExpression = UpdateExpression.slice(0, -1);
  let updateUserParams = {
    TableName: "game_hub_dashbaord",
    Key: {
      dashboard_id: "1122",
    },
    UpdateExpression: UpdateExpression,
    ExpressionAttributeValues: ExpressionAttributeValues,
    ReturnValues: "UPDATED_NEW",
  };
  await update_dynamo(updateUserParams);
};

const listDashboardDetails = async (event) => {
  let dashboardDetails = await scan_dynamo({ TableName: "game_hub_dashbaord" });
  if (dashboardDetails.Count == 0) throw new Error("Dashboard Not Found");
  let response = {};
  response.Items = dashboardDetails.Items;
  return {
    Status: "Success",
    Data: response,
  };
};

//================== User Functions ======//

const createUser = async (event) => {
  const checkUsersAlreadyExistsParams = {
    TableName: "gameHub_Users",
    IndexName: "user_email_id-index",
    KeyConditionExpression: "user_email_id = :user_email_id",
    ExpressionAttributeValues: {
      ":user_email_id": event.user_email_id,
    },
  };
  let userDetails = await query_dynamo(checkUsersAlreadyExistsParams);
  if (userDetails.Count > 0)
    throw new Error(`User with Email ${event.user_email_id} already exists`);

  const createUserParams = {
    TableName: "gameHub_Users",
    Item: {
      user_id: generateUniqueCode(),
      user_status: "ACTIVE",
      added_on: Date.now(), //Math.floor(new Date.now() / 1000),
      user_type: event.user_type,
      user_name: event.user_name,
      contact_number: event.contact_number,
      country_code: "+" + event.country_code,
      user_email_id: event.user_email_id,
    },
  };
  await insert_dynamo(createUserParams);

  const cognitoparams = {
    UserPoolId: "ap-south-1_ZjZNJXOEP",
    Username: event.user_email_id,
    UserAttributes: [
      {
        Name: "email",
        Value: event.user_email_id,
      },
    ],
    TemporaryPassword: "Admin@1234",
  };
  await create_cognito(cognitoparams);

  const checkDashboardParams = {
    TableName: "game_hub_dashbaord",
    KeyConditionExpression: "dashboard_id = :dashboard_id",
    ExpressionAttributeValues: {
      ":dashboard_id": "1122",
    },
  };
  let updateDashboardParams;
  let dashbaordDetils = await query_dynamo(checkDashboardParams);
  if (dashbaordDetils.Count > 0) {
    let dashboardItem = dashbaordDetils.Items[0];
    updateDashboardParams = {
      total_users: dashboardItem.total_users + 1,
      total_admins:
        event.user_type === "ADMIN"
          ? dashboardItem.total_admins + 1
          : dashboardItem.total_cafe_crew,
      total_cafe_crew:
        event.user_type === "MANAGER"
          ? dashboardItem.total_cafe_crew + 1
          : dashboardItem.total_cafe_crew,
      total_gamers:
        event.user_type === "GAMER"
          ? dashboardItem.total_gamers + 1
          : dashboardItem.total_gamers,
    };
  }

  await updateDashboard(updateDashboardParams);
  return {
    Status: "Success",
    Status_Message: "User Created Successfully",
  };
};

const updateUser = async (event) => {
  let UpdateExpression = "SET ";
  let ExpressionAttributeValues = {};
  for (const field in event) {
    if (
      field == "user_name" ||
      field == "contact_number" ||
      field == "country_code"
    ) {
      UpdateExpression += `${field} = :${field},`;
      ExpressionAttributeValues[":" + field] = event[field];
    }
  }
  UpdateExpression = UpdateExpression.slice(0, -1);
  let updateUserParams = {
    TableName: "gameHub_Users",
    Key: {
      user_id: event.user_id,
    },
    UpdateExpression: UpdateExpression,
    ExpressionAttributeValues: ExpressionAttributeValues,
    ReturnValues: "UPDATED_NEW",
  };
  await update_dynamo(updateUserParams);
  return {
    Status: "Success",
    Status_Message: "User Updated Successfully",
  };
};

const listUsers = async (event) => {
  let userDetails = await scan_dynamo({ TableName: "gameHub_Users" });
  if (userDetails.Count == 0) throw new Error("User Not Found");
  let response = {};
  response.Items = userDetails.Items;
  return {
    Status: "Success",
    Data: response,
  };
};

const getCurrentUser = async (event) => {
  const getCurrentUserParams = {
    TableName: "gameHub_Users",
    IndexName: "user_email_id-index",
    KeyConditionExpression: "user_email_id = :user_email_id",
    ExpressionAttributeValues: {
      ":user_email_id": event.user_email_id,
    },
  };
  let userDetails = await query_dynamo(getCurrentUserParams);
  if (userDetails.Count == 0) throw new Error("User Not Found");
  return {
    Status: "SUCCESS",
    data: userDetails.Items[0],
  };
};

//===================== Centers Functions =================//

const listCenters = async (event) => {
  let centerDetails = await scan_dynamo({ TableName: "gameHub_centers" });
  if (centerDetails.Count == 0) throw new Error("User Not Found");
  let response = {};
  response.Items = centerDetails.Items;
  return {
    Status: "Success",
    Data: response,
  };
};

const createCenter = async (event) => {
  const createCenterParams = {
    TableName: "gameHub_centers",
    Item: {
      center_id: generateUniqueCode(),
      center_status: "ACTIVE",
      added_on: Date.now(),
      user_id: event.user_id,
      center_code: event.center_code,
      center_name: event.center_name,
      contact_number: event.contact_number,
      country_code: "+" + event.country_code,
      user_email_id: event.user_email_id,
      center_zip_code: event.center_zip_code,
      location_name: event.location_name,
      location_id: event.location_id,
    },
  };
  await insert_dynamo(createCenterParams);

  const checkDashboardParams = {
    TableName: "game_hub_dashbaord",
    KeyConditionExpression: "dashboard_id = :dashboard_id",
    ExpressionAttributeValues: {
      ":dashboard_id": "1122",
    },
  };
  let updateDashboardParams;
  let dashbaordDetils = await query_dynamo(checkDashboardParams);
  if (dashbaordDetils.Count > 0) {
    let dashboardItem = dashbaordDetils.Items[0];
    updateDashboardParams = {
      total_centers: dashboardItem.total_centers + 1,
    };
  }

  await updateDashboard(updateDashboardParams);
  return {
    Status: "Success",
    Status_Message: "Center Created Successfully",
  };
};

const editCenter = async (event) => {
  let UpdateExpression = "SET ";
  let ExpressionAttributeValues = {};
  for (const field in event) {
    if (
      field == "center_code" ||
      field == "center_name" ||
      field == "contact_number" ||
      field == "country_code" ||
      field == "user_email_id" ||
      field == "center_zip_code" ||
      field == "location_name" ||
      field == "location_id"
    ) {
      UpdateExpression += `${field} = :${field},`;
      ExpressionAttributeValues[":" + field] = event[field];
    }
  }
  UpdateExpression = UpdateExpression.slice(0, -1);
  let updateUserParams = {
    TableName: "gameHub_centers",
    Key: {
      center_id: event.center_id,
    },
    UpdateExpression: UpdateExpression,
    ExpressionAttributeValues: ExpressionAttributeValues,
    ReturnValues: "UPDATED_NEW",
  };
  await update_dynamo(updateUserParams);
  return {
    Status: "Success",
    Status_Message: "Center Updated Successfully",
  };
};

//===================== Locations Functions =================//
const listLocations = async (event) => {
  let locationDetails = await scan_dynamo({ TableName: "Game_hub_locations" });
  if (locationDetails.Count == 0) throw new Error("Locations Not Found");
  let response = {};
  response.Items = locationDetails.Items;
  return {
    Status: "Success",
    Data: response,
  };
};

const createLocation = async (event) => {
  const createLocationParams = {
    TableName: "Game_hub_locations",
    Item: {
      location_id: generateUniqueCode(),
      location_status: "ACTIVE",
      added_on: Date.now(),
      location_name: event.location_name,
      location_address: event.location_address,
      user_id: event.user_id,
    },
  };
  await insert_dynamo(createLocationParams);

  const checkDashboardParams = {
    TableName: "game_hub_dashbaord",
    KeyConditionExpression: "dashboard_id = :dashboard_id",
    ExpressionAttributeValues: {
      ":dashboard_id": "1122",
    },
  };
  let updateDashboardParams;
  let dashbaordDetils = await query_dynamo(checkDashboardParams);
  if (dashbaordDetils.Count > 0) {
    let dashboardItem = dashbaordDetils.Items[0];
    updateDashboardParams = {
      total_locations: dashboardItem.total_locations + 1,
    };
  }
  await updateDashboard(updateDashboardParams);

  return {
    Status: "Success",
    Status_Message: "Location Created Successfully",
  };
};

const editLocation = async (event) => {
  let UpdateExpression = "SET ";
  let ExpressionAttributeValues = {};
  for (const field in event) {
    if (
      field == "location_address" ||
      field == "location_name" ||
      field == "location_status"
    ) {
      UpdateExpression += `${field} = :${field},`;
      ExpressionAttributeValues[":" + field] = event[field];
    }
  }
  UpdateExpression = UpdateExpression.slice(0, -1);
  let updateUserParams = {
    TableName: "Game_hub_locations",
    Key: {
      location_id: event.location_id,
    },
    UpdateExpression: UpdateExpression,
    ExpressionAttributeValues: ExpressionAttributeValues,
    ReturnValues: "UPDATED_NEW",
  };
  await update_dynamo(updateUserParams);
  return {
    Status: "Success",
    Status_Message: "Location Updated Successfully",
  };
};

//==================== Devive Functions ===============//

const addDevice = async (event) => {
  let checkCenterExistsParams = {
    TableName: "gameHub_centers",
    KeyConditionExpression: "center_id = :center_id",
    ExpressionAttributeValues: {
      ":center_id": event.center_id,
    },
  };
  let centerDetails = await query_dynamo(checkCenterExistsParams);
  if (centerDetails.Count == 0) throw new Error("Center Not Found");
  let createDeviceParams = {
    TableName: "gameHub_devices",
    Item: {
      device_id: generateUniqueCode(),
      added_on: Date.now(),
      device_name: event.device_name,
      device_capacity: event.device_capacity,
      device_price: event.device_price,
      device_status: "AVAILABLE",
      center_id: event.center_id,
    },
  };
  await insert_dynamo(createDeviceParams);

  const checkDashboardParams = {
    TableName: "game_hub_dashbaord",
    KeyConditionExpression: "dashboard_id = :dashboard_id",
    ExpressionAttributeValues: {
      ":dashboard_id": "1122",
    },
  };
  let updateDashboardParams;
  let dashbaordDetils = await query_dynamo(checkDashboardParams);
  if (dashbaordDetils.Count > 0) {
    let dashboardItem = dashbaordDetils.Items[0];
    updateDashboardParams = {
      total_devices: dashboardItem.total_devices + 1,
    };
  }
  await updateDashboard(updateDashboardParams);

  return {
    Status: "Success",
    Status_Message: `Device has been added to center: ${centerDetails.Items[0].center_name} Successfully.`,
  };
};

const editDevice = async (event) => {
  if (event.center_id) {
    let checkCenterExistsParams = {
      TableName: "gameHub_centers",
      KeyConditionExpression: "center_id = :center_id",
      ExpressionAttributeValues: {
        ":center_id": event.center_id,
      },
    };
    let centerDetails = await query_dynamo(checkCenterExistsParams);
    if (centerDetails.Count == 0) throw new Error("Center Not Found");
  } else {
    throw new Error("Center Id is required");
  }

  let UpdateExpression = "SET ";
  let ExpressionAttributeValues = {};
  for (const field in event) {
    if (
      field == "device_name" ||
      field == "device_capacity" ||
      field == "center_id" ||
      field == "device_price" ||
      field == "device_status"
    ) {
      UpdateExpression += `${field} = :${field},`;
      ExpressionAttributeValues[":" + field] = event[field];
    }
  }
  UpdateExpression = UpdateExpression.slice(0, -1);
  let updateUserParams = {
    TableName: "gameHub_devices",
    Key: {
      device_id: event.device_id,
    },
    UpdateExpression: UpdateExpression,
    ExpressionAttributeValues: ExpressionAttributeValues,
    ReturnValues: "UPDATED_NEW",
  };
  await update_dynamo(updateUserParams);
  return {
    Status: "Success",
    Status_Message: "Location Updated Successfully",
  };
};

const listDevices = async (event) => {
  let getCenterDevicesParams = {
    TableName: "gameHub_devices",
    IndexName: "center_id-index",
    KeyConditionExpression: "center_id = :center_id",
    ExpressionAttributeValues: {
      ":center_id": event.center_id,
    },
  };
  let deviceDetails = await query_dynamo(getCenterDevicesParams);
  if (deviceDetails.Count == 0) throw new Error("Devices Not Found");
  let response = {};
  response.Items = deviceDetails.Items;
  return {
    Status: "Success",
    Data: response,
  };
};

//===================== Games Functions ======================//

const addGame = async (event) => {
  let checkCenterExistsParams = {
    TableName: "gameHub_centers",
    KeyConditionExpression: "center_id = :center_id",
    ExpressionAttributeValues: {
      ":center_id": event.center_id,
    },
  };
  let centerDetails = await query_dynamo(checkCenterExistsParams);
  if (centerDetails.Count == 0) throw new Error("Center Not Found");

  let checkDeviceExistsParams = {
    TableName: "gameHub_devices",
    KeyConditionExpression: "device_id = :device_id",
    ExpressionAttributeValues: {
      ":device_id": event.device_id,
    },
  };
  let deviceDetails = await query_dynamo(checkDeviceExistsParams);
  if (deviceDetails.Count == 0) throw new Error("Device Not Found");

  let createGameParams = {
    TableName: "gameHub_games",
    Item: {
      game_id: generateUniqueCode(),
      added_on: Date.now(),
      game_status: "AVAILABLE",
      game_name: event.game_name,
      game_description: event.game_description,
      device_id: event.device_id,
      center_id: event.center_id,
    },
  };
  await insert_dynamo(createGameParams);

  const checkDashboardParams = {
    TableName: "game_hub_dashbaord",
    KeyConditionExpression: "dashboard_id = :dashboard_id",
    ExpressionAttributeValues: {
      ":dashboard_id": "1122",
    },
  };
  let updateDashboardParams;
  let dashbaordDetils = await query_dynamo(checkDashboardParams);
  if (dashbaordDetils.Count > 0) {
    let dashboardItem = dashbaordDetils.Items[0];
    updateDashboardParams = {
      total_games: dashboardItem.total_games + 1,
    };
  }
  await updateDashboard(updateDashboardParams);

  return {
    Status: "Success",
    Status_Message: "Game has been added Successfully",
  };
};

const listGames = async (event) => {
  const getGamesByDeviceIDParams = {
    TableName: "gameHub_games",
    IndexName: "device_id-index",
    KeyConditionExpression: "device_id = :device_id",
    ExpressionAttributeValues: {
      ":device_id": event.device_id,
    },
  };
  let gamesDetails = await query_dynamo(getGamesByDeviceIDParams);
  if (gamesDetails.Count == 0) throw new Error("Games Not Found");
  let response = {};
  response.Items = gamesDetails.Items;
  return {
    Status: "Success",
    Data: response,
  };
};

const editGame = async (event) => {
  if (event.center_id) {
    let checkCenterExistsParams = {
      TableName: "gameHub_centers",
      KeyConditionExpression: "center_id = :center_id",
      ExpressionAttributeValues: {
        ":center_id": event.center_id,
      },
    };
    let centerDetails = await query_dynamo(checkCenterExistsParams);
    if (centerDetails.Count == 0) throw new Error("Center Not Found");
  } else {
    throw new Error("Center Id is required");
  }

  if (event.device_id) {
    let checkDeviceExistsParams = {
      TableName: "gameHub_devices",
      KeyConditionExpression: "device_id = :device_id",
      ExpressionAttributeValues: {
        ":device_id": event.device_id,
      },
    };
    let deviceDetails = await query_dynamo(checkDeviceExistsParams);
    if (deviceDetails.Count == 0) throw new Error("Device Not Found");
  } else {
    throw new Error("Device Id is required");
  }

  let UpdateExpression = "SET ";
  let ExpressionAttributeValues = {};
  for (const field in event) {
    if (
      field == "game_name" ||
      field == "game_description" ||
      field == "center_id" ||
      field == "game_status" ||
      field == "device_id"
    ) {
      UpdateExpression += `${field} = :${field},`;
      ExpressionAttributeValues[":" + field] = event[field];
    }
  }
  UpdateExpression = UpdateExpression.slice(0, -1);
  let updateUserParams = {
    TableName: "gameHub_games",
    Key: {
      game_id: event.game_id,
    },
    UpdateExpression: UpdateExpression,
    ExpressionAttributeValues: ExpressionAttributeValues,
    ReturnValues: "UPDATED_NEW",
  };
  await update_dynamo(updateUserParams);
  return {
    Status: "Success",
    Status_Message: "Location Updated Successfully",
  };
};

//========================== Bookings Functions ====================//

const bookSloth = async (event) => {
  let checkCenterExistsParams = {
    TableName: "gameHub_centers",
    KeyConditionExpression: "center_id = :center_id",
    ExpressionAttributeValues: {
      ":center_id": event.center_id,
    },
  };
  let centerDetails = await query_dynamo(checkCenterExistsParams);
  if (centerDetails.Count == 0) throw new Error("Center Not Found");

  let checkDeviceExistsParams = {
    TableName: "gameHub_devices",
    KeyConditionExpression: "device_id = :device_id",
    ExpressionAttributeValues: {
      ":device_id": event.device_id,
    },
  };
  let deviceDetails = await query_dynamo(checkDeviceExistsParams);
  if (deviceDetails.Count == 0) throw new Error("Device Not Found");
  let createBookingParams = {
    TableName: "game_hub_sloth_bookings",
    Item: {
      sloth_id: generateUniqueCode(),
      added_on: Date.now(),
      sloth_status: event.sloth_status,
      final_amount: event.final_amount,
      center_id: event.center_id,
      center_name: event.center_name,
      device_id: event.device_id,
      device_name: event.device_name,
      user_id: event.user_id,
      user_email_id: event.user_email_id,
      user_name: event.user_name,
      sloth_booked_for: event.sloth_booked_for,
      sloth_booked_duration: event.sloth_booked_duration,
      sloth_booked_date_and_time: event.sloth_booked_date_and_time,
    },
  };
  await insert_dynamo(createBookingParams);

  const checkDashboardParams = {
    TableName: "game_hub_dashbaord",
    KeyConditionExpression: "dashboard_id = :dashboard_id",
    ExpressionAttributeValues: {
      ":dashboard_id": "1122",
    },
  };
  let updateDashboardParams;
  let dashbaordDetils = await query_dynamo(checkDashboardParams);
  if (dashbaordDetils.Count > 0) {
    let dashboardItem = dashbaordDetils.Items[0];
    updateDashboardParams = {
      total_bookings: dashboardItem.total_bookings + 1,
      total_revenue:
        event.sloth_status === "BOOKED"
          ? dashboardItem.total_revenue + event.final_amount
          : dashboardItem.total_revenue,
    };
  }
  await updateDashboard(updateDashboardParams);

  return {
    Status: "Success",
    Status_Message: "Slot booked Successfully",
  };
};

const listSloths = async (event) => {
  let response = {};
  if (event.user_id) {
    let getUserSlotsParams = {
      TableName: "game_hub_sloth_bookings",
      IndexName: "user_id-index",
      KeyConditionExpression: "user_id = :user_id",
      ExpressionAttributeValues: {
        ":user_id": event.user_id,
      },
    };
    let slotDetails = await query_dynamo(getUserSlotsParams);
    if (slotDetails.Count == 0) throw new Error("No Slots Found for the user");
    response.Items = slotDetails.Items;
  } else {
    let slotDetails = await scan_dynamo({
      TableName: "game_hub_sloth_bookings",
    });
    if (slotDetails.Count == 0) throw new Error("No Slots Found");
    response.Items = slotDetails.Items;
  }

  return {
    Status: "Success",
    Data: response,
    Length: response.Items.length,
  };
};

export const handler = async (event) => {
  console.log("EVENT :", event);

  switch (event.command) {
    //================= RazorPay ============//

    case "generateOrderID":
      return await generateOrderID(event);

    //===== Dashboard Commands====//
    case "listDashboardDetails":
      return await listDashboardDetails(event);

    //=============== User Commands ====///
    case "getCurrentUser":
      return await getCurrentUser(event);

    case "createUser":
      return await createUser(event);

    case "listUsers":
      return await listUsers(event);

    case "updateUser":
      return await updateUser(event);
    //=============== Centers Commands ================//
    case "listCenters":
      return await listCenters(event);

    case "createCenter":
      return await createCenter(event);

    case "editCenter":
      return await editCenter(event);
    //=============== Locations Commands ================//
    case "listLocations":
      return await listLocations(event);

    case "createLocation":
      return await createLocation(event);

    case "editLocation":
      return await editLocation(event);

    //================ Device Commands ============//
    case "addDevice":
      return await addDevice(event);

    case "editDevice":
      return await editDevice(event);

    case "listDevices":
      return await listDevices(event);
    //================ Games Commands ============//
    case "listGames":
      return await listGames(event);

    case "editGame":
      return await editGame(event);

    case "addGame":
      return await addGame(event);

    //=================Slots Commands ============//

    case "bookSloth":
      return await bookSloth(event);

    case "listSloths":
      return await listSloths(event);

    default:
      throw new Error("Invalid Command");
  }
};
