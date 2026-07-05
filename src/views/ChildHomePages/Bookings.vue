<template>
  <div>
    <Overlay :overlay="overlay"></Overlay>
    <Snackbar :SnackBarComponent="SnackBarComponent"></Snackbar>
    <RefundAmountDialog :dialogRefundAmount="dialogRefundAmount" :StoreObj="StoreObj" @clicked="dialogRefundAmountEmit">
    </RefundAmountDialog>
    <v-card elevation="0" density="compact" :height="mainCardHeight" class="overflow-y-auto ml-2 mr-6" rounded="xl"
      color="#eef2f6">
      <v-card-text class="pa-2">
        <v-card density="compact" elevation="0" rounded="xl" class="ma-2">
          <v-card-text class="pa-0">
            <v-row no-gutters align="center">
              <v-col cols="12" xs="12" sm="12" md="12">
                <v-toolbar density="compact" elevation="0" color="white">
                  <div class="d-flex align-center">
                    <h2 class="ml-5">Bookings</h2>
                    <v-icon color="primary" class="mx-1 mt-1" @click="refreshMethod">mdi-refresh</v-icon>
                  </div>

                  <v-spacer></v-spacer>
                  <v-text-field variant="outlined" elevation="0" density="compact"
                    class="mr-4 mt-6 field_height field_label_size field_font" max-width="220" color="primary"
                    label="Search" v-model="search">
                    <template v-slot:prepend-inner>
                      <div align="center">
                        <v-icon color="primary" size="small">mdi-magnify</v-icon>
                      </div>
                    </template>
                  </v-text-field>
                  <v-btn class="mr-6 fontVariant1 rounded-lg" color="primary" size="small" variant="flat"
                    @click="drawer = true" v-if="
                      $store.getters.getCurrentUserDetails.user_type === 'GAMER'
                    "><v-icon class="mr-1">mdi-plus</v-icon>
                    Book a slot
                  </v-btn>
                </v-toolbar>
              </v-col>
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
                      <v-chip :color="item.sloth_status === 'BOOKED'
                          ? 'green'
                          : item.sloth_status === 'REFUNDED'
                            ? 'blue'
                            : 'red'
                        ">
                        <div class="fontVariant2">
                          {{ item.sloth_status }}
                        </div>
                      </v-chip>
                    </template>

                    <template v-slot:[`item.action`]="{ item }">
                      
                      <v-btn v-if="item.sloth_status === 'BOOKED' &&
                        $store.getters.getCurrentUserDetails.user_type !== 'GAMER'
                      " 
                      color="primary" variant="text" size="small" @click="openDialog('REFUND', item)">
                        <v-icon class="mx-1" size="small">mdi-redo</v-icon>Refund
                      </v-btn>
                      <div v-else>-</div>
                    </template>
                  </v-data-table>
                </v-card>
              </v-col>
              <v-col cols="12">
                <v-navigation-drawer width="450" location="right" v-model="drawer" density="compact" elevation="0">
                  <v-card density="compact" elevation="0" rounded="lg">
                    <v-card-text class="my-2">
                      <div class="d-flex align-center mx-1">
                        <h1>Book a sloth</h1>
                        <v-spacer> </v-spacer>
                        <v-btn class="mr-1 fontVariant0 rounded-lg" color="primary" size="small" variant="outlined"
                          @click="drawer = false" :disabled="buttonLoading"><v-icon class="mr-1">mdi-backspace</v-icon>
                          Back
                        </v-btn>
                      </div>
                    </v-card-text>

                    <v-card-text class="ma-0 pa-0">
                      <h4 class="ml-5">Select center*</h4>
                    </v-card-text>

                    <v-card-text class="ma-0 pa-0">
                      <v-select variant="outlined" elevation="0" density="compact"
                        class="mx-5 mt-2 field_height field_label_size field_font" color="primary" label="Center*"
                        :items="getAllListCentersArray" item-title="center_name" item-value="center_id"
                        v-model="selectedCenterId">
                        <template v-slot:prepend-inner>
                          <div align="center">
                            <v-icon color="primary" size="small">mdi-database</v-icon>
                          </div>
                        </template>
                      </v-select>
                    </v-card-text>

                    <v-card-text class="ma-0 pa-0">
                      <h4 class="ml-5">Select device*</h4>
                    </v-card-text>
                    <v-card-text class="ma-0 pa-0">
                      <v-select variant="outlined" elevation="0" density="compact"
                        class="mx-5 mt-2 field_height field_label_size field_font" color="primary" label="Devices*"
                        :items="getAllListDevicesArray" item-title="device_name" item-value="device_id"
                        v-model="selectedDeviceId">
                        <template v-slot:prepend-inner>
                          <div align="center">
                            <v-icon color="primary" size="small">mdi-monitor-cellphone-star</v-icon>
                          </div>
                        </template>

                        <template v-slot:selection="{ props, item }">
                          <div v-bind="props" class="fontVariant1">
                            {{ item.raw.device_name }}
                          </div>
                        </template>
                      </v-select>
                    </v-card-text>

                    <v-card-text v-if="slothLoading">
                      <v-progress-linear class="px-2" color="primary" indeterminate></v-progress-linear>
                    </v-card-text>

                    <v-card-text class="ma-0 pa-0 text-center mb-2" v-if="slothLoading">
                      <b class="text-primary"> loading sloths please wait.. </b>
                    </v-card-text>

                    <div v-if="
                      selectedDeviceId &&
                      selectedCenterId &&
                      dateAndTimeSlots.length > 0
                    ">
                      <v-card-text class="ma-0 pa-0">
                        <h4 class="ml-5">Sloths*</h4>
                      </v-card-text>

                      <v-card-text class="ma-0 pa-0">
                        <v-card density="compact" elevation="0" style="border-radius: 0px">
                          <v-card-text class="mx-3 pa-0">
                            <v-row no-gutters class="mt-2">
                              <v-col cols="12" md="6" v-for="(slot, index) in dateAndTimeSlots" :key="index">
                                <v-chip style="width: 200px; height: 80px" variant="outlined" label :color="isSelected === slot.id ? 'green' : 'primary'
                                  " :class="{
                                    cursorPointer: slot.status === 'Available',
                                    disabledCursor: slot.status !== 'Available',
                                    disabledCursor_noClick:
                                      slot.status !== 'Available',
                                  }" class="my-1 mx-2 d-flex flex-column justify-center align-center cursorPointer"
                                  @click="checkSelectedSloth(slot)">
                                  <div class="my-2 text-center">
                                    <div class="fontVariant1 my-1" :class="slot.status === 'Booked'
                                        ? 'text-error'
                                        : isSelected === slot.id
                                          ? 'text-green'
                                          : 'text-primary'
                                      ">
                                      {{ slot.formattedSlot }}
                                    </div>

                                    <div class="my-1">
                                      <v-chip :color="slot.color == 'error'
                                          ? 'error'
                                          : isSelected === slot.id
                                            ? 'green'
                                            : 'primary'
                                        " size="small">
                                        <b class="fontVariant0">{{
                                          isSelected === slot.id
                                            ? "InProgress"
                                            : slot.status
                                        }}</b>
                                      </v-chip>
                                      <v-icon color="green" class="mx-1"
                                        v-if="isSelected === slot.id">mdi-check-circle</v-icon>
                                    </div>
                                  </div>
                                </v-chip>
                              </v-col>
                              <v-col cols="12">
                                <b class="text-primary ma-" v-if="isSelected">Final Amount* : {{ finalAmount }}</b>
                              </v-col>
                            </v-row>
                          </v-card-text>
                        </v-card>
                      </v-card-text>
                    </div>
                    <v-card-actions v-if="!slothLoading">
                      <v-spacer></v-spacer>
                      <v-btn class="mx-2 fontVariant1 rounded-lg" color="primary" size="small" variant="outlined"
                        @click="drawer = false" :disabled="buttonLoading"><v-icon class="mr-1">mdi-close</v-icon> cancel
                      </v-btn>

                      <v-btn class="mx-2 fontVariant1 rounded-lg" color="primary" size="small" variant="flat"
                        @click="validateFromMethod" :loading="buttonLoading"><v-icon class="mr-1">mdi-check</v-icon>
                        Pay now
                      </v-btn>
                    </v-card-actions>
                  </v-card>
                </v-navigation-drawer>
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
import RefundAmountDialog from "@/components/Bookings/Dialogs/RefundAmountDialog.vue";
import { getAllListCenters } from "@/mixins/Centers/getAllListCenters";
import { getAllListDevices } from "@/mixins/Devices/getAllListDevices";
import { getAllListSloths } from "@/mixins/Bookings/getAllListSloths";
import { formateEphochDate } from "@/mixins/Extras/formateEphochDate";
import { bookSloth, generateOrderID } from "@/graphql/mutations";
import { generateClient } from "aws-amplify/api";

const client = generateClient();
import { format } from "date-fns";
export default {
  components: {
    Overlay,
    Snackbar,
    RefundAmountDialog,
  },
  mixins: [
    getAllListSloths,
    getAllListCenters,
    getAllListDevices,
    formateEphochDate,
  ],

  data() {
    return {
      StoreObj: {},
      tab: null,
      drawer: false,
      isSelected: null,
      buttonLoading: false,
      slothLoading: false,
      dialogRefundAmount: false,
      dateAndTimeSlots: [],
      getAllListSlothsArray: [],
      currentUserSloths: [],
      backendSlothDates: [],
      getAllListCentersArray: [],
      getAllListDevicesArray: [],
      selectedCenterId: "",
      selectedDeviceId: "",
      noDataText: "",
      search: "",
      overlay: false,
      SnackBarComponent: {},
      tableHeight: 0,
      mainCardHeight: 0,

      headers: [
        { title: "#", value: "sl_no" },
        { title: "Name", value: "sloth_booked_for" },
        { title: "Sloth Booked For", value: "sloth_booked_date_and_time" },
        { title: "Center Name", value: "center_name" },
        { title: "Device Name", value: "device_name" },
        { title: "Amount", value: "final_amount" },
        { title: "Status", value: "sloth_status" },
        { title: "Action", value: "action" },
      ],
      bookSlothInput: {
        center_id: "",
        center_name: "",
        device_id: "",
        device_name: "",
        user_email_id: "",
        sloth_booked_date_and_time: "",
        sloth_booked_duration: "ONE_HOUR",
        sloth_booked_for: "",
        user_id: "",
        user_name: "",
      },
      finalAmount: 0,
    };
  },
  watch: {
    async drawer(value) {
      if (value) {
        await this.refreshMethod();
      }
    },
    async selectedCenterId(value) {
      if (value) {
        this.isSelected = null;
        this.dateAndTimeSlots = [];
        let selectedCenterItem = this.getAllListCentersArray.find(
          (item) => item.center_id === value
        );
        if (selectedCenterItem) {
          this.bookSlothInput.center_name = selectedCenterItem.center_name;
        }
        await this.getAllListDevicesMethod(value);
      }
    },
    selectedDeviceId(value) {
      if (value) {
        this.dateAndTimeSlots = [];
        this.isSelected = null;
        let selectedDeviceItem = this.getAllListDevicesArray.find(
          (item) => item.device_id === value
        );
        console.log("selectedDeviceItem", selectedDeviceItem);
        if (selectedDeviceItem) {
          this.bookSlothInput.device_name = selectedDeviceItem.device_name;
          this.generateDateAndTimeSlots();
          this.finalAmount = selectedDeviceItem.device_price;
        }
      }
    },
  },

  async mounted() {
    await this.refreshMethod();
  },
  methods: {
    async refreshMethod() {
      this.selectedCenterId = "";
      this.selectedDeviceId = "";
      this.isSelected = null;
      this.mainCardHeight = window.innerHeight - 105;
      this.tableHeight = window.innerHeight - 265;
      await this.getAllListSlothsMethod();
      await this.getAllListCentersMethod();
    },
    generateDateAndTimeSlots() {
      this.slothLoading = true;
      setTimeout(() => {
        this.dateAndTimeSlots = []; // Ensure it's an empty array
        const now = new Date();
        let idCounter = 1; // Initialize ID counter

        for (let i = 0; i < 5; i++) {
          const currentDate = new Date(now);
          currentDate.setDate(now.getDate() + i);

          let startHour = 10;
          if (i === 0) {
            startHour = Math.max(10, now.getHours() + 1);
          }

          for (let hour = startHour; hour <= 17; hour++) {
            const slot = new Date(currentDate);
            slot.setHours(hour, 0, 0, 0);

            const formattedSlot = format(slot, "EEE dd MMM hh:mm a");

            let status = "Available"; // Default status
            let color = "green"; // Default color for available slots

            if (this.backendSlothDates.length > 0) {
              const isBooked = this.backendSlothDates.some(
                (item) =>
                  item.device_id === this.selectedDeviceId &&
                  item.sloth_booked_date_and_time === formattedSlot
              );

              if (isBooked) {
                status = "Booked";
                color = "error"; // Change color for booked slots
              }
            }

            this.dateAndTimeSlots.push({
              id: idCounter++, // Assign a unique ID
              formattedSlot: formattedSlot,
              status: status,
              color: color,
            });
          }
        }
        console.log("this.dateAndTimeSlots", this.dateAndTimeSlots);
        this.slothLoading = false;
      }, 500);
    },

    async validateFromMethod() {
      if (!this.selectedCenterId) {
        this.showSnackbar("Please select a center to continue.");
      } else if (!this.selectedDeviceId) {
        this.showSnackbar("Please select a device to continue.");
      } else if (
        !this.bookSlothInput.sloth_booked_date_and_time ||
        this.bookSlothInput.sloth_booked_date_and_time === ""
      ) {
        this.showSnackbar("Please select a slot to continue.");
      } else {
        await this.generateOrderIDMethod();
      }
    },

    checkSelectedSloth(slot) {
      this.bookSlothInput.sloth_booked_date_and_time = "";
      this.isSelected = null;
      if (slot) {
        if (slot.status === "Available") {
          this.isSelected = slot.id;
          this.bookSlothInput.sloth_booked_date_and_time = slot.formattedSlot;
          console.log("isSelected", this.isSelected, slot);
        }
      }
    },

    showSnackbar(message) {
      this.SnackBarComponent = {
        SnackbarVmodel: true,
        SnackbarColor: "error",
        Top: true,
        SnackbarText: message,
      };
    },

    async generateOrderIDMethod() {
      this.buttonLoading = true;
      try {
        const inputParams = {
          amount: this.finalAmount,
          currency: "INR",
        };
        let result = await client.graphql({
          query: generateOrderID,
          variables: {
            input: inputParams,
          },
        });
        console.log("result of GenerateOrderIDMethod", result);
        let resultObj = JSON.parse(result.data.generateOrderID);
        if (resultObj.Status === "Success") {
          const order_id = resultObj.OrderID;
          console.log("order_id..", order_id);
          if (order_id) {
            await this.razorPayDialogMethod(order_id);
          }
        }
      } catch (error) {
        console.log("error...", error);
        this.SnackBarComponent = {
          SnackbarVmodel: true,
          SnackbarColor: "error",
          Top: true,
          SnackbarText: error,
        };
      } finally {
        this.buttonLoading = false;
      }
    },

    async razorPayDialogMethod(order_id) {
      this.buttonLoading = true;
      try {
        var check = {
          key: "rzp_test_tvmTA1SBq15bpj",
          amount: this.finalAmount,
          currency: "INR",
          name: "GameHub Credits",
          description: "GameHub",
          image: require("@/assets/gameHubFavIcon.png"),
          order_id: order_id,
          handler: this.razorpayResponse,
          prefill: {
            name: "",
            email: this.$store.getters.get_user_email_id,
          },
          notes: {
            address: "",
          },
          theme: {
            color: "#5e35b1",
          },
          modal: {
            ondismiss: async () => {
              const bookingStatus = "FAILED";
              await this.bookSlothMethod(bookingStatus);
            },
          },
        };
        var rzp1 = new Razorpay(check);
        rzp1.on("payment.failed", this.razorpayResponse);
        rzp1.open();
      } catch (error) {
        this.SnackBarComponent = {
          SnackbarVmodel: true,
          SnackbarColor: "error",
          Top: true,
          SnackbarText: error,
        };
      } finally {
        this.buttonLoading = false;
      }
    },

    async razorpayResponse(response) {
      this.buttonLoading = true;
      if (response.hasOwnProperty("error")) {
        // this.SnackBarComponent = {
        //   SnackbarVmodel: true,
        //   SnackbarColor: "error",
        //   Top: true,
        //   SnackbarText: response,
        // };
        const bookingStatus = "FAILED";
        await this.bookSlothMethod(bookingStatus);
      } else {
        // this.SnackBarComponent = {
        //   SnackbarVmodel: true,
        //   SnackbarColor: "green",
        //   Top: true,
        //   SnackbarText: response,
        // };
        const bookingStatus = "BOOKED";
        await this.bookSlothMethod(bookingStatus);
      }
      this.buttonLoading = false;
    },
    async bookSlothMethod(bookingStatus) {
      this.buttonLoading = true;
      try {
        let inputParams = {
          sloth_status: bookingStatus,
          final_amount: this.finalAmount,
          center_id: this.selectedCenterId,
          center_name: this.bookSlothInput.center_name,
          device_id: this.selectedDeviceId,
          device_name: this.bookSlothInput.device_name,
          user_email_id: this.$store.getters.getCurrentUserDetails.user_id,
          sloth_booked_date_and_time:
            this.bookSlothInput.sloth_booked_date_and_time,
          sloth_booked_duration: "ONE_HOUR",
          sloth_booked_for: this.$store.getters.getCurrentUserDetails.user_name,
          user_id: this.$store.getters.getCurrentUserDetails.user_id,
          user_name: this.$store.getters.getCurrentUserDetails.user_name,
        };
        console.log("inputParams of bookSlothMethod", inputParams);
        let result = await client.graphql({
          query: bookSloth,
          variables: {
            input: inputParams,
          },
        });
        console.log("result of bookSlothMethod", result);
        let successMsg = JSON.parse(result.data.bookSloth);
        if (successMsg.Status === "Success") {
          this.SnackBarComponent = {
            SnackbarVmodel: true,
            SnackbarColor: bookingStatus === "BOOKED" ? "green" : "error",
            Top: true,
            SnackbarText:
              bookingStatus === "BOOKED"
                ? successMsg.Status_Message
                : "Payment failed..!!",
          };
          this.drawer = false;
          await this.getAllListSlothsMethod();
        }
      } catch (error) {
        //console.log("error in bookSlothMethod", error);
        this.SnackBarComponent = {
          SnackbarVmodel: true,
          SnackbarColor: "error",
          Top: true,
          SnackbarText: error.errors[0].message,
        };
      } finally {
        this.buttonLoading = false;
      }
    },
    openDialog(action, item) {
      if (action === "REFUND") {
        this.StoreObj = item;
        this.StoreObj.action = action;
        this.dialogRefundAmount = true;
      }
    },
    async dialogRefundAmountEmit(toggle) {
      this.dialogRefundAmount = false;
      if (toggle == 2) {
        await this.refreshMethod();
      }
    },
  },
};
</script>

<style scoped>
.v-navigation-drawer {
  border: none !important;
}
</style>
