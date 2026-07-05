import { listUsers } from "@/graphql/queries";
import { generateClient } from "aws-amplify/api";
const client = generateClient();
export const getAllListUsers = {
  data() {
    return {
      getAllListUsersArray: [],
      getAllListManagers: [],
      getAllListAdmins: [],
      getAllListGamers: [],
      overlay: false,
      noDataText: "",
    };
  },
  methods: {
    async getAllListUsersMethod(userType) {
      this.getAllListUsersArray = [];
      this.getAllListManagers = [];
      this.getAllListAdmins = [];
      this.getAllListGamers = [];
      this.overlay = true;
      this.noDataText = ""; // Reset noDataText
      try {
        let result = await client.graphql({
          query: listUsers,
          variables: {
            input: {
              user_email_id: this.$store.getters.get_user_email_id,
            },
          },
        });
        //console.log("result of getAllListUsersMethod", result);
        let successMsg = JSON.parse(result.data.listUsers);
        if (successMsg.Status === "Success") {
          this.getAllListUsersArray = JSON.parse(
            result.data.listUsers
          ).Data.Items;

          //console.log("getAllListUsersArray", this.getAllListUsersArray);
          if (this.getAllListUsersArray.length > 0) {
            this.getAllListUsersArray.sort(
              (a, b) => new Date(b.added_on) - new Date(a.added_on)
            );
            if (userType === "ADMIN") {
              this.getAllListAdmins = this.getAllListUsersArray.filter(
                (item) => item.user_type === userType
              );
              //console.log("getAllListAdmins", this.getAllListAdmins);
              this.noDataText = this.getAllListAdmins.length
                ? ""
                : "No Admin data available";
            } else if (userType === "MANAGER") {
              this.getAllListManagers = this.getAllListUsersArray.filter(
                (item) => item.user_type === userType
              );
              //console.log("getAllListManagers", this.getAllListManagers);
              this.noDataText = this.getAllListManagers.length
                ? ""
                : "No Manager data available";
            } else {
              this.getAllListGamers = this.getAllListUsersArray.filter(
                (item) => item.user_type === userType
              );
              //console.log("getAllListGamers", this.getAllListGamers);
              this.noDataText = this.getAllListGamers.length
                ? ""
                : "No Gamer data available";
            }
          }
        }
      } catch (error) {
        //console.log("error in getAllListUsersMethod", error);
        this.getAllListUsersArray = [];
        this.noDataText = error.errors[0].message || "An error occurred";
      } finally {
        this.overlay = false;
      }
    },
  },
};
