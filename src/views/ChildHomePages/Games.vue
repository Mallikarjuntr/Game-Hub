<template>
  <div>
    <Overlay :overlay="overlay"></Overlay>

    <CreateEditGameDialog :dialogCreateEditGame="dialogCreateEditGame" @clicked="dialogCreateEditGameEmit"
      :StoreObj="StoreObj"></CreateEditGameDialog>

    <v-card elevation="0" density="compact" :height="mainCardHeight" class="overflow-y-auto ml-2 mr-6" rounded="xl"
      color="#eef2f6">
      <v-card-text class="pa-2">
        <v-card density="compact" elevation="0" rounded="xl" class="ma-2">
          <v-card-text class="pa-0">
            <v-row no-gutters align="center">
              <v-col cols="12" xs="12" sm="12" md="12">
                <v-toolbar density="compact" elevation="0" color="white">
                  <div class="d-flex align-center">
                    <h2 class="ml-5">Games</h2>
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
                  <v-select variant="outlined" elevation="0" density="compact"
                    class="mr-4 mt-6 field_height field_label_size field_font" max-width="220" color="primary"
                    label="Center*" :items="getAllListCentersArray" item-title="center_name" item-value="center_id"
                    v-model="selectedCenterId">
                    <template v-slot:prepend-inner>
                      <div align="center">
                        <v-icon color="primary" size="small">mdi-filter-variant</v-icon>
                      </div>
                    </template>
                    <template v-slot:selection="{ props, item }">
                      <div v-bind="props" class="fontVariant1">
                        {{ item.raw.center_name }}
                      </div>
                    </template>
                  </v-select>
                  <v-select variant="outlined" elevation="0" density="compact"
                    class="mr-4 mt-6 field_height field_label_size field_font" max-width="220" color="primary"
                    label="Devices*" :items="getAllListDevicesArray" item-title="device_name" item-value="device_id"
                    v-model="selectedDeviceId">
                    <template v-slot:prepend-inner>
                      <div align="center">
                        <v-icon color="primary" size="small">mdi-filter-variant</v-icon>
                      </div>
                    </template>

                    <template v-slot:selection="{ props, item }">
                      <div v-bind="props" class="fontVariant1">
                        {{ item.raw.device_name }}
                      </div>
                    </template>
                  </v-select>

                  <v-btn v-if="
                    $store.getters.getCurrentUserDetails.user_type !== 'GAMER'
                  " class="mr-6 fontVariant1 rounded-lg" color="primary" size="small" variant="flat"
                    @click="openDialog('CREATE_GAME')"><v-icon class="mr-1">mdi-plus</v-icon>Add game
                  </v-btn>
                </v-toolbar>
              </v-col>
              <v-col cols="12" xs="12" sm="12" md="12">
                <v-card elevation="0" density="compact">
                  <v-divider></v-divider>
                  <v-skeleton-loader type="table-row@12" :loading="overlay">
                    <v-data-table density="compact" elevation="0" :search="search" :headers="headers"
                      :items="getAllListGamesArray" :height="tableHeight" class="overflow-y-auto" items-per-page="15"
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

                      <template v-slot:[`item.added_on`]="{ item }">
                        <div class="fontVariant2">
                          <v-icon size="small" color="primary">
                            mdi-calendar</v-icon>
                          {{ formateEphochDateMethod(item.added_on) }}
                        </div>
                      </template>
                      <template v-slot:[`item.game_name`]="{ item }">
                        <div class="fontVariant2 mx-1">
                          {{ item.game_name }}
                        </div>
                      </template>

                      <template v-slot:[`item.game_description`]="{ item }">
                        <div class="fontVariant2">
                          {{ item.game_description }}
                        </div>
                      </template>

                      <template v-slot:[`item.game_status`]="{ item }">
                        <v-chip :color="item.game_status === 'AVAILABLE' ? 'green' : 'red'
                          ">
                          <div class="fontVariant2">
                            {{ item.game_status }}
                          </div>
                        </v-chip>
                      </template>
                      <template v-slot:[`item.actions`]="{ item }">
                        <div class="fontVariant2 d-flex align-center">
                          <v-icon v-if="
                            $store.getters.getCurrentUserDetails.user_type !==
                            'GAMER'
                          " size="small" color="green" @click="
                              openDialog(
                                'EDIT_GAME',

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
import CreateEditGameDialog from "@/components/Games/Dialogs/CreateEditGameDialog.vue";
import { getAllListCenters } from "@/mixins/Centers/getAllListCenters";
import { getAllListDevices } from "@/mixins/Devices/getAllListDevices";
import { getAllListGames } from "@/mixins/Games/getAllListGames";
import { getCurrentUserDetails } from "@/mixins/Extras/getCurrentUserDetails";
import { formateEphochDate } from "@/mixins/Extras/formateEphochDate";
export default {
  components: {
    Overlay,
    CreateEditGameDialog,
  },
  mixins: [
    getAllListCenters,
    getAllListDevices,
    getAllListGames,
    formateEphochDate,
    getCurrentUserDetails,
  ],
  data() {
    return {
      overlay: false,
      dialogCreateEditGame: false,
      mainCardHeight: 0,
      tableHeight: 0,
      search: "",
      noDataText: "",
      selectedCenterId: "",
      selectedDeviceId: "",
      getAllListCentersArray: [],
      getAllListDevicesArray: [],
      getAllListGamesArray: [],
      headers: [
        { title: "#", value: "sl_no" },
        { title: "Created on", value: "added_on" },
        {
          title: "Game name",
          value: "game_name",
        },
        { title: "Game description", value: "game_description" },

        { title: "Status", value: "game_status" },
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
        let deviceResult = await this.getAllListDevicesMethod(value);
        if (deviceResult && deviceResult === "SUCCESS") {
          this.selectedDeviceId = this.getAllListDevicesArray[0].device_id;
        }
      }
    },
    async selectedDeviceId(value) {
      if (value) {
        this.getCurrentUserObject = {};
        this.getCurrentUserObject = this.$store.getters.getCurrentUserDetails;
        await this.getAllListGamesMethod(value);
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
      let returnedResult = await this.getAllListCentersMethod();
      if (returnedResult && returnedResult === "SUCCESS") {
        this.selectedCenterId = this.getAllListCentersArray[0].center_id;
      }
    },

    openDialog(action, item) {
      switch (action) {
        case "CREATE_GAME":
          this.StoreObj.action = action;
          this.dialogCreateEditGame = true;

          break;
        case "EDIT_GAME":
          this.StoreObj = item;
          this.StoreObj.action = action;
          this.dialogCreateEditGame = true;

          break;

        default:
      }
    },
    async dialogCreateEditGameEmit(toggle) {
      this.dialogCreateEditGame = false;
      if (toggle == 2) {
        await this.getAllListGamesMethod(this.selectedDeviceId);
      }
    },
  },
};
</script>
