import { getCurrentUser } from "@/graphql/mutations";
import { generateClient } from "aws-amplify/api";
const client = generateClient();
export const getCurrentUserDetails = {
  data() {
    return {
      getCurrentUserObject: {},
      overlay: false,
      SnackBarComponent: {},
    };
  },
  methods: {
    async getCurrentUserMethod() {
      this.overlay = true;
      try {
        let result = await client.graphql({
          query: getCurrentUser,
          variables: {
            input: {
              user_email_id: this.$store.getters.get_user_email_id,
            },
          },
        });
        //console.log("result getCurrentUserMethod", result);
        let successMsg = JSON.parse(result.data.getCurrentUser);
        if (successMsg.Status === "SUCCESS") {
          this.getCurrentUserObject = JSON.parse(
            result.data.getCurrentUser
          ).data

          this.$store.commit(
            "SET_CURRENTUSER_DETAILS",
            this.getCurrentUserObject
          );
          //console.log("this.getCurrentUserObject", this.getCurrentUserObject);
        console.log("storeCurrentUser",this.$store.getters.getCurrentUserDetails)
          return "SUCCESS";
        }
      } catch (error) {
        //console.log("error in getCurrentUserMethod", error);
        this.getCurrentUserObject = {};
        if (error && error.message === "No federated jwt") {
          this.SnackBarComponent = {
            SnackbarVmodel: true,
            SnackbarColor: "error",
            Top: true,
            SnackbarText:
              "Your session has expired. Please log in again to continue.",
          };
        }

        return "ERROR";
      } finally {
        this.overlay = false;
        this.mounted = true;
        // //console.log("stored User", this.$store.getters.getCurrentUser);
      }
    },
  },
};
