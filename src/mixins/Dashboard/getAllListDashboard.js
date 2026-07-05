import { listDashboardDetails } from "@/graphql/queries";
import { generateClient } from "aws-amplify/api";
const client = generateClient();
export const getAllListDashboard = {
  data() {
    return {
      getAllListDashboardArray: [],
      locationDashboardChartsArray: [],
      overlay: false,
      noDataText: "",
    };
  },
  methods: {
    async getAllListDashboardMethod() {
      this.overlay = true;
      try {
        let result = await client.graphql({
          query: listDashboardDetails,
          variables: {
            input: {
              user_email_id: this.$store.getters.get_user_email_id,
            },
          },
        });
        //console.log("result of getAllListDashboardMethod", result);
        let successMsg = JSON.parse(result.data.listDashboardDetails);
        if (successMsg.Status === "Success") {
          this.getAllListDashboardArray = JSON.parse(
            result.data.listDashboardDetails
          ).Data.Items;

          console.log(
            "getAllListDashboardArray",
            this.getAllListDashboardArray
          );

          if (this.getAllListDashboardArray.length > 0) {
            const dashboardData = this.getAllListDashboardArray[0];
            this.getDashboardMetrics(dashboardData);
          }
        }
      } catch (error) {
        //console.log("error in getAllListDevicesMathod", error);
        this.getAllListDashboardArray = [];
        this.noDataText = error.errors[0].message;
      } finally {
        this.overlay = false;
      }
    },
    getDashboardMetrics(dashboardData) {
      this.locationDashboardChartsArray = [
        {
          title: "Users",
          chartType: "pie",
          icon: "mdi-account-group",
          chartHeight: "250",
          series: [
            dashboardData.total_admins ? dashboardData.total_admins : 0,
            dashboardData.total_cafe_crew ? dashboardData.total_cafe_crew : 0,
            dashboardData.total_gamers ? dashboardData.total_gamers : 0,
          ],
          chartOptions: {
            chart: {
              fontFamily: "Poppins, sans-serif",
            },
            colors: ["#4CAF50", "#26A69A", "#5d87ff"],
            labels: ["Admins", "Cafe Crew", "Gamers"],
            legend: { position: "bottom" },

            dataLabels: {
              enabled: true,
              formatter: function (val) {
                return val.toFixed(1) + "%";
              },
            },
            tooltip: {
              y: {
                formatter: function (val) {
                  return val;
                },
              },
            },
          },
        },

        {
          title: "Info",
          chartType: "pie",
          icon: "mdi-information",
          chartHeight: "250",
          series: [
            dashboardData.total_centers ? dashboardData.total_centers : 0,
            dashboardData.total_locations ? dashboardData.total_locations : 0,
            dashboardData.total_devices ? dashboardData.total_devices : 0,
          ],
          chartOptions: {
            chart: {
              fontFamily: "Poppins, sans-serif",
            },
            colors: ["#4CAF50", "#26A69A", "#5d87ff"],
            labels: ["Centers", "Locations", "Devices"],
            legend: { position: "bottom" },

            dataLabels: {
              enabled: true,
              formatter: function (val) {
                return val.toFixed(1) + "%";
              },
            },
            tooltip: {
              y: {
                formatter: function (val) {
                  return val;
                },
              },
            },
          },
        },
      ];
    },
  },
};
