<template>
  <div>
    <Overlay :overlay="overlay"></Overlay>

    <CreateEditDeviceDialog
      :dialogCreateEditDevice="dialogCreateEditDevice"
      @clicked="dialogCreateEditDeviceEmit"
      :StoreObj="StoreObj"
    ></CreateEditDeviceDialog>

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
          <v-card-text class="pa-0">
            <v-row no-gutters align="center">
              <v-col cols="12" xs="12" sm="12" md="12">
                <v-toolbar density="compact" elevation="0" color="white">
                  <div class="d-flex align-center">
                    <h2 class="ml-5">Devices</h2>
                    <v-icon
                      color="primary"
                      class="mx-1 mt-1"
                      @click="refreshMethod"
                      >mdi-refresh</v-icon
                    >
                  </div>

                  <v-spacer></v-spacer>
                  <v-text-field
                    variant="outlined"
                    elevation="0"
                    density="compact"
                    class="mr-4 mt-6 field_height field_label_size field_font"
                    max-width="220"
                    color="primary"
                    label="Search"
                  >
                    <template v-slot:prepend-inner>
                      <div align="center">
                        <v-icon color="primary" size="small"
                          >mdi-magnify</v-icon
                        >
                      </div>
                    </template>
                  </v-text-field>
                  <v-select
                    variant="outlined"
                    elevation="0"
                    density="compact"
                    class="mr-4 mt-6 field_height field_label_size field_font"
                    max-width="220"
                    color="primary"
                    label="Center*"
                    :items="getAllListCentersArray"
                    item-title="center_name"
                    item-value="center_id"
                    v-model="selectedCenterId"
                  >
                    <template v-slot:prepend-inner>
                      <div align="center">
                        <v-icon color="primary" size="small"
                          >mdi-filter-variant</v-icon
                        >
                      </div>
                    </template>
                  </v-select>

                  <v-btn
                    v-if="
                      getCurrentUserObject.user_type !== 'GAMER' 
                    "
                    class="mr-6 fontVariant1 rounded-lg"
                    color="primary"
                    size="small"
                    variant="flat"
                    @click="openDialog('CREATE_DEVICE')"
                    ><v-icon class="mr-1">mdi-plus</v-icon>Add device
                  </v-btn>
                </v-toolbar>
              </v-col>
              <v-col cols="12" xs="12" sm="12" md="12">
                <v-card elevation="0" density="compact">
                  <v-divider></v-divider>
                  <v-skeleton-loader type="table-row@12" :loading="overlay">
                    <v-data-table
                      density="compact"
                      elevation="0"
                      :search="search"
                      :headers="headers"
                      :items="getAllListDevicesArray"
                      :height="tableHeight"
                      class="overflow-y-auto"
                      items-per-page="15"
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

                      <template v-slot:[`item.added_on`]="{ item }">
                        <div class="fontVariant2">
                          <v-icon size="small" color="primary">
                            mdi-calendar</v-icon
                          >
                          {{ formateEphochDateMethod(item.added_on) }}
                        </div>
                      </template>
                      <template v-slot:[`item.device_name`]="{ item }">
                        <div class="fontVariant2 mx-1">
                          {{ item.device_name }}
                        </div>
                      </template>

                      <template v-slot:[`item.device_capacity`]="{ item }">
                        <div class="fontVariant2">
                          {{ item.device_capacity }}
                        </div>
                      </template>

                      <template v-slot:[`item.device_price`]="{ item }">
                        <div class="fontVariant2">
                          {{ item.device_price }}
                          <v-icon color="primary" class="mx-1" size="x-small "
                            >mdi-currency-inr</v-icon
                          >
                        </div>
                      </template>

                      <template v-slot:[`item.device_status`]="{ item }">
                        <v-chip
                          :color="
                            item.device_status === 'AVAILABLE' ? 'green' : 'red'
                          "
                        >
                          <div class="fontVariant2">
                            {{ item.device_status }}
                          </div>
                        </v-chip>
                      </template>
                      <template v-slot:[`item.actions`]="{ item }">
                        <div class="fontVariant2 d-flex align-center">
                          <v-icon
                            v-if="
                              getCurrentUserObject.user_type !== 'GAMER'
                            "
                            size="small"
                            color="green"
                            @click="
                              openDialog(
                                'EDIT_DEVICE',

                                item
                              )
                            "
                            >mdi-pencil-outline</v-icon
                          >
                        </div>
                      </template>
                    </v-data-table>
                  </v-skeleton-loader>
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
import CreateEditDeviceDialog from "@/components/Devices/Dialogs/CreateEditDeviceDialog.vue";
import { getAllListDevices } from "@/mixins/Devices/getAllListDevices";
import { getAllListCenters } from "@/mixins/Centers/getAllListCenters";
import { getCurrentUserDetails } from "@/mixins/Extras/getCurrentUserDetails";
import { formateEphochDate } from "@/mixins/Extras/formateEphochDate";
export default {
  components: {
    Overlay,
    CreateEditDeviceDialog,
  },
  mixins: [
    getAllListDevices,
    getAllListCenters,
    getCurrentUserDetails,
    formateEphochDate,
  ],
  data() {
    return {
      overlay: false,
      dialogCreateEditDevice: false,
      mainCardHeight: 0,
      tableHeight: 0,
      search: "",
      noDataText: "",
      selectedCenterId: "",
      getAllListDevicesArray: [],
      getAllListCentersArray: [],
      headers: [
        { title: "#", value: "sl_no" },
        { title: "Created on", value: "added_on" },
        {
          title: "Device name",
          value: "device_name",
        },
        { title: "Device capacity", value: "device_capacity" },

        { title: "Price tag", value: "device_price" },

        { title: "Status", value: "device_status" },
        { title: "Actions", value: "actions" },
      ],

      StoreObj: {},
      getCurrentUserObject: {},
    };
  },
  watch: {
    async selectedCenterId(value) {
      if (value) {
        this.getCurrentUserObject = {};
        this.getCurrentUserObject = this.$store.getters.getCurrentUserDetails;
        await this.getAllListDevicesMethod(value);
      }
    },
  },
  async mounted() {
    await this.refreshMethod();
  },

  methods: {
    async refreshMethod() {
      this.mainCardHeight = window.innerHeight - 105;
      this.tableHeight = window.innerHeight - 265;
      this.getCurrentUserObject = {};

      let returnedResult = await this.getAllListCentersMethod();
      if (returnedResult && returnedResult === "SUCCESS") {
        this.selectedCenterId = this.getAllListCentersArray[0].center_id;
      }
    },

    openDialog(action, item) {
      switch (action) {
        case "CREATE_DEVICE":
          this.StoreObj.action = action;
          this.dialogCreateEditDevice = true;

          break;
        case "EDIT_DEVICE":
          this.StoreObj = item;
          this.StoreObj.action = action;
          this.dialogCreateEditDevice = true;

          break;

        default:
      }
    },
    async dialogCreateEditDeviceEmit(toggle) {
      this.dialogCreateEditDevice = false;
      if (toggle == 2) {
        await this.getAllListDevicesMethod(this.selectedCenterId);
      }
    },
  },
};
</script>
