import { listGames } from "@/graphql/queries";
import { generateClient } from "aws-amplify/api";
const client = generateClient();
export const getAllListGames = {
  data() {
    return {
      overlay: false,
      noDataText: "",
      getAllListGamesArray: [],
    };
  },
  methods: {
    async getAllListGamesMethod(deviceId) {
      this.overlay = true;
      try {
        let result = await client.graphql({
          query: listGames,
          variables: {
            input: {
              device_id: deviceId,
            },
          },
        });
        //console.log("result of getAllListGamesMethod", result);
        let successMsg = JSON.parse(result.data.listGames);
        if (successMsg.Status === "Success") {
          this.getAllListGamesArray = JSON.parse(
            result.data.listGames
          ).Data.Items;
          this.getAllListGamesArray.sort(
            (a, b) => new Date(b.added_on) - new Date(a.added_on)
          );
          console.log("getAllListGamesArray", this.getAllListGamesArray);
          return "SUCCESS";
        }
      } catch (error) {
        //console.log("error in getAllListDevicesMathod", error);
        this.getAllListGamesArray = [];
        this.noDataText = error.errors[0].message;
        return "ERROR";
      } finally {
        this.overlay = false;
      }
    },
  },
};
