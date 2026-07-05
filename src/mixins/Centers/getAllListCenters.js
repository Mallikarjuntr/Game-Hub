import { listCenters } from "@/graphql/queries";
import { generateClient } from "aws-amplify/api";
const client = generateClient();
export const getAllListCenters = {
  data() {
    return {
      overlay: false,
      noDataText: "",
      getAllListCentersArray: [],
      
     
    };
  },
  methods: {
    async getAllListCentersMethod() {
      this.overlay = true;
      try {
        let result = await client.graphql({
          query: listCenters,
          variables: {
            input: {
              user_email_id: this.$store.getters.get_user_email_id,
            },
          },
        });
        //console.log("result of getAllListCentersMethod", result);
        let successMsg = JSON.parse(result.data.listCenters);
        if (successMsg.Status === "Success") {
          this.getAllListCentersArray = JSON.parse(
            result.data.listCenters
          ).Data.Items;
          this.getAllListCentersArray.sort(
            (a, b) => new Date(b.added_on) - new Date(a.added_on)
          );
            //console.log("getAllListCentersArray", this.getAllListCentersArray);
          return "SUCCESS";
        
        }
      } catch (error) {
        //console.log("error in getAllListDevicesMathod", error);
        this.getAllListCentersArray = [];
        this.noDataText = error.errors[0].message;
        return "ERROR";
      } finally {
        this.overlay = false;
      }
    },
  },
};
