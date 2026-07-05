<template>
  <div>
    <Overlay :overlay="overlay"></Overlay>
    <Snackbar :SnackBarComponent="SnackBarComponent"></Snackbar>
    <v-card elevation="0" density="compact" :height="mainCardHeight" class="overflow-y-auto ml-2 mr-6" rounded="xl"
      color="#eef2f6">
      <v-card-text class="pa-2">
        <v-card density="compact" elevation="0" rounded="xl" class="ma-2">
          <v-card-text class="pa-0">
            <v-row no-gutters align="center">
              <v-col cols="12" xs="12" sm="12" md="12">
                <v-toolbar density="compact" elevation="0" class="ma-2" color="white" height="60">
                  <!-- <div class="heading2 ml-3 my-1">
                    <v-tabs left hide-slider color="white" v-model="filtersTab">
                      <v-tab
                        v-for="(tabItem, tabIndex) in tabItems"
                        :key="tabIndex"
                        class="text-capitalize"
                        selected-class="bg-primary"
                        >{{ tabItem }}
                      </v-tab>
                    </v-tabs>
                  </div> -->

                  <div class="d-flex align-center">
                    <h2 class="ml-5">Filters</h2>
                    <!-- <v-icon
                      color="primary"
                      class="mx-1 mt-1"
                      @click="refreshMethod"
                      >mdi-refresh</v-icon
                    > -->
                  </div>

                  <v-spacer></v-spacer>
                  <b class="mr-4 text-primary" v-if="totalRevinue">Total revinue* : {{ totalRevinue
                  }}<v-icon color="primary" size="x-small">mdi-currency-inr</v-icon></b>
                  <v-text-field variant="outlined" elevation="0" density="compact"
                    class="mr-4 mt-6 field_height field_label_size field_font" max-width="220" color="primary"
                    label="Search" v-model="search">
                    <template v-slot:prepend-inner>
                      <div align="center">
                        <v-icon color="primary" size="small">mdi-magnify</v-icon>
                      </div>
                    </template>
                  </v-text-field>

                  <v-select variant="outlined" elevation="0" density="compact"
                    class="mr-4 mt-6 field_height field_label_size field_font" max-width="220" color="primary"
                    label="Filter by" v-model="selectedFilter" :items="enumArray">
                    <template v-slot:prepend-inner>
                      <div align="center">
                        <v-icon color="primary" size="x-small">mdi-filter</v-icon>
                      </div>
                    </template>
                  </v-select>
                </v-toolbar></v-col>
              <v-col cols="12">
                <v-col cols="12" xs="12" sm="12" md="12">
                  <v-card elevation="0" density="compact">
                    <v-divider></v-divider>
                    <v-data-table density="compact" elevation="0" :search="search" :headers="headers"
                      :items="getAllListSlothsArray" :height="tableHeight" class="overflow-y-auto" items-per-page="10"
                      :no-data-text="noDataText">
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

                      <template v-slot:[`item.sloth_booked_date_and_time`]="{ item }">
                        <div class="fontVariant2">
                          <v-icon size="small" color="primary">
                            mdi-calendar</v-icon>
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
                        <v-chip :color="item.sloth_status === 'BOOKED' ? 'green' : 'red'
                          ">
                          <div class="fontVariant2">
                            {{ item.sloth_status }}
                          </div>
                        </v-chip>
                      </template>
                    </v-data-table>
                  </v-card>
                </v-col>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-card-text>
    </v-card>
  </div>
</template>
<script>
import Snackbar from "@/components/Extras/Snackbar.vue";
import Overlay from "@/components/Extras/Overlay.vue";
import { getAllListSloths } from "@/mixins/Bookings/getAllListSloths";
export default {
  components: {
    Snackbar,
    Overlay,
  },
  mixins: [getAllListSloths],
  data() {
    return {
      filtersTab: null,
      overlay: false,
      mainCardHeight: 0,
      tableHeight: 0,
      search: "",
      SnackBarComponent: {},
      getAllListSlothsArray: [],
      tabItems: ["Booking", "Users"],
      headers: [
        { title: "#", value: "sl_no" },
        { title: "Name", value: "sloth_booked_for" },
        { title: "Sloth Booked For", value: "sloth_booked_date_and_time" },
        { title: "Center Name", value: "center_name" },
        { title: "Device Name", value: "device_name" },
        { title: "Amount", value: "final_amount" },
        { title: "Status", value: "sloth_status" },
      ],
      enumArray: ["All", "Today", "Month"],
      selectedFilter: "",
      totalRevinue: 0,
    };
  },
  async mounted() {
    await this.refreshMethod();
  },
  watch: {
    async selectedFilter(value) {
      if (value) {
        await this.getAllListSlothsMethod();

        if (value === "Today") {
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const todayEpochStart = today.getTime();
          const todayEpochEnd = todayEpochStart + 86400000;

          this.getAllListSlothsArray = this.getAllListSlothsArray.filter(
            (item) => {
              return (
                item.added_on >= todayEpochStart &&
                item.added_on < todayEpochEnd
              );
            }
          );
        } else if (value === "Month") {
          const today = new Date();
          const currentYear = today.getFullYear();
          const currentMonth = today.getMonth();

          this.getAllListSlothsArray = this.getAllListSlothsArray.filter(
            (item) => {
              const itemDate = new Date(item.added_on);
              return (
                itemDate.getFullYear() === currentYear &&
                itemDate.getMonth() === currentMonth
              );
            }
          );
        }

        // Common revenue calculation after filtering
        this.totalRevinue = 0;
        this.getAllListSlothsArray.forEach((item) => {
          if (item.sloth_status === "BOOKED") {
            this.totalRevinue += item.final_amount;
          }
        });

        console.log("Filtered List:", this.getAllListSlothsArray);
        console.log("Total Revenue:", this.totalRevinue);
      }
    },

    async filtersTab(value) {
      if (value == 0) {
        this.selectedFilter = "All";
      } else if (value == 1) {
      }
    },
  },
  methods: {
    async refreshMethod() {
      this.mainCardHeight = window.innerHeight - 105;
      this.tableHeight = window.innerHeight - 285;

      if (this.filtersTab == null) {
        this.filtersTab = 0;
      }
    },
  },
};
</script>
