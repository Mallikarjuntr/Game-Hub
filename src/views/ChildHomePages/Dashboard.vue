<template>
  <div>
    <Overlay :overlay="overlay"></Overlay>
    <Snackbar :SnackBarComponent="SnackBarComponent"></Snackbar>

    <v-card
      elevation="0"
      density="compact"
      :height="mainCardHeight"
      class="overflow-y-auto ml-2 mr-6"
      rounded="xl"
      color="#eef2f6"
    >
      <v-card-text class="pa-2">
        <v-card density="compact" elevation="0" rounded="xl" class="ma-2">
          <v-card-text v-if="getAllListDashboardArray.length > 0">
            <v-row no-gutters>
              <v-col cols="12" xs="12" sm="12" md="12">
                <v-toolbar density="compact" elevation="0" color="white">
                  <div class="d-flex align-center">
                    <h2 class="ml-5">Dashboard</h2>
                    <v-icon
                      color="primary"
                      class="mx-1 mt-1"
                      @click="refreshMethod"
                      >mdi-refresh</v-icon
                    >
                  </div>

                  <v-spacer></v-spacer>
                </v-toolbar>
              </v-col>

              <v-col
                cols="12"
                sm="12"
                md="3"
                lg="3"
                xl="3"
                class="cursorPointer"
              >
                <v-card
                  class="dashboardCard ma-1 pa-0 d-flex flex-column justify-center"
                  elevation="0"
                  density="compact"
                  rounded="lg"
                  height="100"
                  style="background-color: #5e35b1"
                >
                  <v-card-text
                    class="d-flex align-center justify-space-between mx-4"
                  >
                    <v-avatar color="#4527a0" size="35" rounded="lg">
                      <v-icon size="small">mdi-currency-usd</v-icon>
                    </v-avatar>

                    <div class="text-right">
                      <div class="text-h6 font-weight-bold">
                        {{ getAllListDashboardArray[0].total_revenue }}
                      </div>
                      <div class="text-subtitle-2">Total Revenue</div>
                    </div>
                  </v-card-text>
                </v-card>
              </v-col>

              <v-col
                cols="12"
                sm="12"
                md="3"
                lg="3"
                xl="3"
                class="cursorPointer"
              >
                <v-card
                  class="dashboardCard ma-1 pa-0 d-flex flex-column justify-center"
                  elevation="0"
                  density="compact"
                  rounded="lg"
                  height="100"
                  style="background-color: #1e88e5"
                >
                  <v-card-text
                    class="d-flex align-center justify-space-between mx-4"
                  >
                    <v-avatar color="#1e88e5" size="35" rounded="lg">
                      <v-icon size="small" color="white">mdi-database</v-icon>
                    </v-avatar>

                    <div class="text-right">
                      <div class="text-h6 font-weight-bold">
                        {{ getAllListDashboardArray[0].total_centers }}
                      </div>
                      <div class="text-subtitle-2">Total Centers</div>
                    </div>
                  </v-card-text>
                </v-card>
              </v-col>

              <v-col
                cols="12"
                sm="12"
                md="3"
                lg="3"
                xl="3"
                class="cursorPointer"
              >
                <v-card
                  class="dashboardCard ma-1 pa-0 d-flex flex-column justify-center"
                  elevation="0"
                  density="compact"
                  rounded="lg"
                  height="100"
                  style="background-color: #fda735"
                >
                  <v-card-text
                    class="d-flex align-center justify-space-between mx-4"
                  >
                    <v-avatar color="#fda735" size="35" rounded="lg">
                      <v-icon size="small" color="white"
                        >mdi-monitor-cellphone-star</v-icon
                      >
                    </v-avatar>

                    <div class="text-right">
                      <div class="text-h6 font-weight-bold">
                        {{ getAllListDashboardArray[0].total_devices }}
                      </div>
                      <div class="text-subtitle-2">Total Devices</div>
                    </div>
                  </v-card-text>
                </v-card>
              </v-col>
              <v-col
                cols="12"
                sm="12"
                md="3"
                lg="3"
                xl="3"
                class="cursorPointer"
              >
                <v-card
                  class="dashboardCard ma-1 pa-0 d-flex flex-column justify-center"
                  elevation="0"
                  density="compact"
                  rounded="lg"
                  height="100"
                  style="background-color: #8fbc8f"
                >
                  <v-card-text
                    class="d-flex align-center justify-space-between mx-4"
                  >
                    <v-avatar color="#8fbc8f" size="35" rounded="lg">
                      <v-icon size="small" color="white">mdi-map-marker</v-icon>
                    </v-avatar>

                    <div class="text-right">
                      <div class="text-h6 font-weight-bold">
                        {{ getAllListDashboardArray[0].total_locations }}
                      </div>
                      <div class="text-subtitle-2">Total Locations</div>
                    </div>
                  </v-card-text>
                </v-card>
              </v-col>
              <v-row
                class="mt-3"
                v-if="locationDashboardChartsArray.length > 0"
              >
                <v-col
                  v-for="(chart, chartIndex) in locationDashboardChartsArray"
                  :key="chartIndex"
                  cols="12"
                  sm="6"
                  md="6"
                >
                  <v-card
                    density="comfortable"
                    elevation="2"
                    rounded="lg"
                    class="ma-1 pa-3"
                  >
                    <v-card-title class="d-flex align-center">
                      <v-icon color="primary" class="mr-2">{{
                        chart.icon
                      }}</v-icon>
                      <span>{{ chart.title }} </span>
                    </v-card-title>
                    <div id="chart">
                      <apexchart
                        :type="chart.chartType"
                        :height="chart.chartHeight"
                        :options="chart.chartOptions"
                        :series="chart.series"
                      >
                      </apexchart>
                    </div>
                  </v-card>
                </v-col>
              </v-row>
              <v-col cols="12" class="my-3">
                <b class="ml-2 text-primary">
                  <v-icon size="small" class="mx-1">mdi-history</v-icon>Recent
                  Bookings*</b
                >
                
              </v-col>
              <v-col cols="12" xs="12" sm="12" md="12">
                <v-card elevation="0" density="compact">
                  <v-divider></v-divider>
                  <v-data-table
                    density="compact"
                    elevation="0"
                    :height="tableHeight"
                    :headers="headers"
                    :items="getAllListSlothsArray"
                    class="overflow-y-auto"
                    items-per-page="10"
                    :no-data-text="noDataText"
                  >
                    <template v-slot:no-data>
                      <div class="text-red text-center fontVariant2">
                        {{ noDataText }}
                      </div>
                    </template>

                    <template v-slot:item.sl_no="{ index }">
                      <div class="fontVariant2">
                        {{ index + 1 }}
                      </div>
                    </template>

                    <template v-slot:[`item.sloth_booked_for`]="{ item }">
                      <div class="fontVariant2">
                        {{ item.sloth_booked_for }}
                      </div>
                    </template>
                    <template v-slot:[`item.center_name`]="{ item }">
                      <div class="fontVariant2">
                        {{ item.center_name }}
                      </div>
                    </template>

                    <template
                      v-slot:[`item.sloth_booked_date_and_time`]="{ item }"
                    >
                      <div class="fontVariant2">
                        <v-icon size="small" color="primary">
                          mdi-calendar</v-icon
                        >
                        {{ item.sloth_booked_date_and_time }}
                      </div>
                    </template>

                    <template v-slot:[`item.device_name`]="{ item }">
                      <div class="fontVariant2">
                        {{ item.device_name }}
                      </div>
                    </template>
                    <template v-slot:[`item.final_amount`]="{ item }">
                      <div class="fontVariant2">
                        {{ item.final_amount }}
                      </div>
                    </template>

                    <template v-slot:[`item.sloth_status`]="{ item }">
                      <v-chip
                        :color="
                          item.sloth_status === 'BOOKED' ? 'green' : 'red'
                        "
                      >
                        <div class="fontVariant2">
                          {{ item.sloth_status }}
                        </div>
                      </v-chip>
                    </template>
                  </v-data-table>
                </v-card>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-card-text>
    </v-card>
  </div>
</template>

<script>
import Overlay from "@/components/Extras/Overlay.vue";
import Snackbar from "@/components/Extras/Snackbar.vue";
import VueApexCharts from "vue3-apexcharts";
import { getAllListDashboard } from "@/mixins/Dashboard/getAllListDashboard";
import { getAllListSloths } from "@/mixins/Bookings/getAllListSloths";
export default {
  components: {
    Overlay,
    Snackbar,
    apexchart: VueApexCharts,
  },
  mixins: [getAllListDashboard, getAllListSloths],
  data() {
    return {
      getAllListDashboardArray: [],
      locationDashboardChartsArray: [],
      overlay: false,
      SnackBarComponent: {},
      mainCardHeight: 0,
      tableHeight: 0,
      noDataText: "",
      getAllListSlothsArray: [],
      headers: [
        { title: "#", value: "sl_no" },
        { title: "Name", value: "sloth_booked_for" },
        { title: "Sloth Booked For", value: "sloth_booked_date_and_time" },
        { title: "Center Name", value: "center_name" },
        { title: "Device Name", value: "device_name" },
        { title: "Amount", value: "final_amount" },
        { title: "Status", value: "sloth_status" },
      ],
    };
  },
  mounted() {
    this.refreshMethod();
  },
  methods: {
    async refreshMethod() {
      this.mainCardHeight = window.innerHeight - 105;
      this.tableHeight = window.innerHeight - 435;
      await this.getAllListDashboardMethod();
      await this.getAllListSlothsMethod();
    },
  },
};
</script>

<style scoped>
.dashboardCard {
  position: relative;
  color: white;
  overflow: hidden;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
  cursor: pointer;
}

.dashboardCard::before,
.dashboardCard::after {
  content: "";
  position: absolute;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(255, 255, 255, 0.3),
    rgba(255, 255, 255, 0)
  );
  z-index: 0;
  animation: float 6s ease-in-out infinite;
}

.dashboardCard::before {
  width: 220px;
  height: 220px;
  top: -80px;
  left: -80px;
  animation-delay: 0s;
}

.dashboardCard::after {
  width: 120px;
  height: 120px;
  bottom: -40px;
  right: -40px;
  animation-delay: 2s;
}

@keyframes float {
  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-20px);
  }
}

.selected_tab {
  background: radial-gradient(
    circle,
    rgba(255, 255, 255, 0.3),
    rgba(255, 255, 255, 0)
  );
}

.v-card-subtitle {
  opacity: 1 !important;
  cursor: pointer;
}
</style>
