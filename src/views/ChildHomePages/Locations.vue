<template>
  <div>
    <Overlay :overlay="overlay"></Overlay>

    <CreateEditLocationDialog :dialogCreateEditLocation="dialogCreateEditLocation"
      @clicked="dialogCreateEditLocationEmit" :StoreObj="StoreObj"></CreateEditLocationDialog>

    <v-card elevation="0" density="compact" :height="mainCardHeight" class="overflow-y-auto ml-2 mr-6" rounded="xl"
      color="#eef2f6">
      <v-card-text class="pa-2">
        <v-card density="compact" elevation="0" rounded="xl" class="ma-2">
          <v-card-text class="pa-0">
            <v-row no-gutters align="center">
              <v-col cols="12" xs="12" sm="12" md="12">
                <v-toolbar density="compact" elevation="0" color="white">
                  <div class="d-flex align-center">
                    <h2 class="ml-5">Locations</h2>
                    <v-icon color="primary" class="mx-1 mt-1" @click="refreshMethod">mdi-refresh</v-icon>
                  </div>

                  <v-spacer></v-spacer>
                  <v-text-field variant="outlined" elevation="0" density="compact"
                    class="mr-4 mt-6 field_height field_label_size field_font" max-width="220" color="primary"
                    label="Search">
                    <template v-slot:prepend-inner>
                      <div align="center">
                        <v-icon color="primary" size="small">mdi-magnify</v-icon>
                      </div>
                    </template>
                  </v-text-field>

                  <v-btn v-if="
                    $store.getters.getCurrentUserDetails.user_type === 'ADMIN'
                  " class="mr-6 fontVariant1 rounded-lg" color="primary" size="small" variant="flat"
                    @click="openDialog('CREATE_LOCATION')"><v-icon class="mr-1">mdi-plus</v-icon>Create Location
                  </v-btn>
                </v-toolbar>
              </v-col>
              <v-col cols="12" xs="12" sm="12" md="12">
                <v-card elevation="0" density="compact">
                  <v-divider></v-divider>
                  <v-skeleton-loader type="table-row@12" :loading="overlay">
                    <v-data-table density="compact" elevation="0" :search="search" :headers="headers"
                      :items="getAllListLocationsArray" :height="tableHeight" class="overflow-y-auto"
                      items-per-page="15" :no-data-text="noDataText">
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
                            mdi-calendar</v-icon>
                          {{ formateEphochDateMethod(item.added_on) }}
                        </div>
                      </template>
                      <template v-slot:[`item.location_name`]="{ item }">
                        <div class="fontVariant2 mx-1">
                          {{ item.location_name }}
                        </div>
                      </template>

                      <template v-slot:[`item.location_address`]="{ item }">
                        <div class="fontVariant2">
                          {{ item.location_address }}
                        </div>
                      </template>

                      <template v-slot:[`item.location_status`]="{ item }">
                        <v-chip :color="item.location_status === 'ACTIVE' ? 'green' : 'red'
                          ">
                          <div class="fontVariant2">
                            {{ item.location_status }}
                          </div>
                        </v-chip>
                      </template>
                      <template v-slot:[`item.actions`]="{ item }">
                        <div class="fontVariant2 d-flex align-center">
                          <v-icon v-if="
                            $store.getters.getCurrentUserDetails.user_type ===
                            'ADMIN'
                          " size="small" color="green" @click="
                              openDialog(
                                'EDIT_LOCATION',

                                item
                              )
                              ">mdi-pencil-outline</v-icon>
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
import CreateEditLocationDialog from "@/components/Locations/Dialogs/CreateEditLocationDialog.vue";
import { getAllListLocations } from "@/mixins/Locations/getAllListLocations";
import { getCurrentUserDetails } from "@/mixins/Extras/getCurrentUserDetails";
import { formateEphochDate } from "@/mixins/Extras/formateEphochDate";
export default {
  components: {
    Overlay,

    CreateEditLocationDialog,
  },
  mixins: [getAllListLocations, getCurrentUserDetails, formateEphochDate],
  data() {
    return {
      overlay: false,
      dialogCreateEditLocation: false,
      mainCardHeight: 0,
      tableHeight: 0,
      search: "",
      noDataText: "",
      getCurrentUserObject: {},
      getAllListLocationsArray: [],
      headers: [
        { title: "#", value: "sl_no" },
        { title: "Created on", value: "added_on" },
        {
          title: "Location name",
          value: "location_name",
        },

        { title: "Location address", value: "location_address" },
        { title: "Status", value: "location_status" },
        { title: "Actions", value: "actions" },
      ],

      StoreObj: {},
    };
  },

  async mounted() {
    await this.refreshMethod();
  },

  methods: {
    async refreshMethod() {
      this.mainCardHeight = window.innerHeight - 105;
      this.tableHeight = window.innerHeight - 265;
      this.getCurrentUserObject = {};
      this.getCurrentUserObject = this.$store.getters.getCurrentUserDetails;

      await this.getAllListLocationsMethod();
    },

    openDialog(action, item) {
      switch (action) {
        case "CREATE_LOCATION":
          this.StoreObj.action = action;
          this.dialogCreateEditLocation = true;
          this.location_address = "GAMER";
          break;
        case "EDIT_LOCATION":
          this.StoreObj = item;
          this.StoreObj.action = action;
          this.dialogCreateEditLocation = true;

          break;

        default:
      }
    },
    async dialogCreateEditLocationEmit(toggle) {
      this.dialogCreateEditLocation = false;
      if (toggle == 2) {
        await this.refreshMethod();
      }
    },
  },
};
</script>
