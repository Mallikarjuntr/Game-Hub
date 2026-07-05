import { listSloths } from "@/graphql/queries";
import { generateClient } from "aws-amplify/api";
const client = generateClient();
export const getAllListSloths = {
  data() {
    return {
      overlay: false,
      noDataText: "",
      getAllListSlothsArray: [],
      currentUserSloths: [],
      backendSlothDates: [],
    };
  },
  methods: {
    async getAllListSlothsMethod() {
      this.getAllListSlothsArray = [];
      this.overlay = true;
      try {
        let result = await client.graphql({
          query: listSloths,
          variables: {
            input: {
              user_id:
                this.$store.getters.getCurrentUserDetails.user_type !== "GAMER"
                  ? undefined
                  : this.$store.getters.getCurrentUserDetails.user_id,
            },
          },
        });
        //console.log("result of getAllListSlothsMethod", result);
        let successMsg = JSON.parse(result.data.listSloths);
        if (successMsg.Status === "Success") {
          this.getAllListSlothsArray = JSON.parse(
            result.data.listSloths
          ).Data.Items;
          this.getAllListSlothsArray.sort(
            (a, b) => new Date(b.added_on) - new Date(a.added_on)
          );
          // let currentUserId = this.$store.getters.getCurrentUserDetails.user_id;
          // this.currentUserSloths = this.getAllListSlothsArray.filter(
          //   (item) => item.user_id === currentUserId
          // );

          // this.backendSlothDates = this.getAllListSlothsArray.filter(
          //   (item) => item.sloth_booked_date_and_time
          // );

          // console.log("backendSlothDates", this.backendSlothDates);

          console.log("getAllListSlothsArray", this.getAllListSlothsArray);
          return "SUCCESS";
        }
      } catch (error) {
        //console.log("error in getAllListDevicesMathod", error);
        this.getAllListSlothsArray = [];
        this.noDataText = error.errors[0].message;
        return "ERROR";
      } finally {
        this.overlay = false;
      }
    },
  },
};
