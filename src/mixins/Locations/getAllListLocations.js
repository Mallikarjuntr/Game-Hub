import { listLocations } from "@/graphql/queries";
import { generateClient } from "aws-amplify/api";
const client = generateClient();
export const getAllListLocations = {
  data() {
    return {
      getAllListLocationsArray: [],
      overlay: false,
      noDataText: "",
    };
  },
  methods: {
    async getAllListLocationsMethod() {
      this.overlay = true;
      try {
        let result = await client.graphql({
          query: listLocations,
          variables: {
            input: {
              user_email_id: this.$store.getters.get_user_email_id,
            },
          },
        });
        //console.log("result of getAllListLocationsMethod", result);
        let successMsg = JSON.parse(result.data.listLocations);
        if (successMsg.Status === "Success") {
          this.getAllListLocationsArray = JSON.parse(
            result.data.listLocations
          ).Data.Items;
          this.getAllListLocationsArray.sort(
            (a, b) => new Date(b.added_on) - new Date(a.added_on)
          );
          //console.log("getAllListLocationsArray", this.getAllListLocationsArray);
        }
      } catch (error) {
        //console.log("error in getAllListDevicesMathod", error);
        this.getAllListLocationsArray = [];
        this.noDataText = error.errors[0].message;
      } finally {
        this.overlay = false;
      }
    },
  },
};
