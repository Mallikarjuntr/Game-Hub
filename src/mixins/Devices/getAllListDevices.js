import { listDevices } from "@/graphql/queries";
import { generateClient } from "aws-amplify/api";
const client = generateClient();
export const getAllListDevices = {
  data() {
    return {
      overlay: false,
      noDataText: "",
      getAllListDevicesArray: [],
      
     
    };
  },
  methods: {
    async getAllListDevicesMethod(centerId) {
      this.overlay = true;
      try {
        let result = await client.graphql({
          query: listDevices,
          variables: {
            input: {
           center_id: centerId
            },
          },
        });
        //console.log("result of getAllListDevicesMethod", result);
        let successMsg = JSON.parse(result.data.listDevices);
        if (successMsg.Status === "Success") {
          this.getAllListDevicesArray = JSON.parse(
            result.data.listDevices
          ).Data.Items;
          this.getAllListDevicesArray.sort(
            (a, b) => new Date(b.added_on) - new Date(a.added_on)
          );
            console.log("getAllListDevicesArray", this.getAllListDevicesArray);
          return "SUCCESS";
        
        }
      } catch (error) {
        //console.log("error in getAllListDevicesMathod", error);
        this.getAllListDevicesArray = [];
        this.noDataText = error.errors[0].message;
        return "ERROR";
      } finally {
        this.overlay = false;
      }
    },
  },
};
