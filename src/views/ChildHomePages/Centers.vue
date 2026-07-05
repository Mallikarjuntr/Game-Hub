<template>
  <div>
    <Overlay :overlay="overlay"></Overlay>
    <CreateEditCenterDialog
      :dialogCreateEditCenter="dialogCreateEditCenter"
      :centerStoreObj="centerStoreObj"
      @clicked="dialogCreateEditCenterEmit"
    ></CreateEditCenterDialog>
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
                    <h2 class="ml-5">Centers</h2>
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
                    v-model="search"
                  >
                    <template v-slot:prepend-inner>
                      <div align="center">
                        <v-icon color="primary" size="small"
                          >mdi-magnify</v-icon
                        >
                      </div>
                    </template>
                  </v-text-field>
                  <v-btn
                    v-if="
                      $store.getters.getCurrentUserDetails.user_type === 'ADMIN'
                    "
                    @click="openDilaog('CREATE_CENTER')"
                    class="mr-6 fontVariant1 rounded-lg"
                    color="primary"
                    size="small"
                    variant="flat"
                    ><v-icon class="mr-1">mdi-plus</v-icon>
                    Create center
                  </v-btn>
                </v-toolbar>
              </v-col>
              <v-col cols="12" xs="12" sm="12" md="12">
                <v-card elevation="0" density="compact">
                  <v-divider></v-divider>
                  <v-data-table
                    density="compact"
                    elevation="0"
                    :search="search"
                    :headers="headers"
                    :items="getAllListCentersArray"
                    :height="tableHeight"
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
                    <template v-slot:[`item.added_on`]="{ item }">
                      <div class="fontVariant2">
                        <v-icon size="small" color="primary">
                          mdi-calendar</v-icon
                        >
                        {{ formateEphochDateMethod(item.added_on) }}
                      </div>
                    </template>

                    <template v-slot:[`item.center_zip_code`]="{ item }">
                      <div class="fontVariant2">
                        {{ item.center_zip_code }}
                      </div>
                    </template>
                    <template v-slot:[`item.center_name`]="{ item }">
                      <div class="fontVariant2">
                        {{ item.center_name }}
                      </div>
                    </template>
                    <template v-slot:[`item.contact_number`]="{ item }">
                      <div class="fontVariant2">
                        {{ item.country_code }} {{ item.contact_number }}
                      </div>
                    </template>
                    <template v-slot:[`item.user_email_id`]="{ item }">
                      <div class="fontVariant2">
                        {{ item.user_email_id }}
                      </div>
                    </template>
                    <template v-slot:[`item.center_status`]="{ item }">
                      <v-chip
                        :color="
                          item.center_status === 'ACTIVE' ? 'green' : 'red'
                        "
                      >
                        <div class="fontVariant2">
                          {{ item.center_status }}
                        </div>
                      </v-chip>
                    </template>
                    <template v-slot:[`item.actions`]="{ item }">
                      <div class="fontVariant2 d-flex align-center">
                        <v-icon
                          v-if="
                            $store.getters.getCurrentUserDetails.user_type ===
                            'ADMIN'
                          "
                          size="small"
                          color="green"
                          @click.stop="openDilaog('EDIT_CENTER', item)"
                          >mdi-pencil-outline</v-icon
                        >
                      </div>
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
import CreateEditCenterDialog from "@/components/Centers/Dialogs/CreateEditCenterDialog.vue";
import { getAllListCenters } from "@/mixins/Centers/getAllListCenters";

import { formateEphochDate } from "@/mixins/Extras/formateEphochDate";
export default {
  components: {
    Overlay,
    CreateEditCenterDialog,
  },
  mixins: [getAllListCenters, formateEphochDate],
  data() {
    return {
      getCurrentUserObject: {},
      dialogCreateEditCenter: false,
      getAllListCentersArray: [],
      centerStoreObj: {},
      noDataText: "",
      search: "",
      overlay: false,
      tableHeight: 0,
      mainCardHeight: 0,
      headers: [
        { title: "#", value: "sl_no" },
        { title: "Created on", value: "added_on" },
        { title: "Center code", value: "center_code" },
        { title: "Center Name", value: "center_name" },
        { title: "Contact person no", value: "contact_number" },
        { title: "Contact person email", value: "user_email_id" },
        { title: "Status", value: "center_status" },
        { title: "Actions", value: "actions" },
      ],
    };
  },

  async mounted() {
    await this.refreshMethod();
  },
  methods: {
    async refreshMethod() {
      this.mainCardHeight = window.innerHeight - 105;
      this.tableHeight = window.innerHeight - 265;
      this.getCurrentUserObject = this.$store.getters.getCurrentUserDetails;
      await this.getAllListCentersMethod();
    },
    openDilaog(action, item) {
      if (action === "CREATE_CENTER") {
        this.centerStoreObj.action = action;
        this.dialogCreateEditCenter = true;
      } else if (action === "EDIT_CENTER") {
        this.centerStoreObj = item;
        this.centerStoreObj.action = action;
        this.dialogCreateEditCenter = true;
      }
    },
    async dialogCreateEditCenterEmit(toggle) {
      this.dialogCreateEditCenter = false;
      if (toggle === 2) {
        await this.getAllListCentersMethod();
      }
    },
  },
};
</script>
