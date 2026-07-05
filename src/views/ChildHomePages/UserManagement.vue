<template>
  <div>
    <Overlay :overlay="overlay"></Overlay>
    <Snackbar :SnackBarComponent="SnackBarComponent"></Snackbar>
    <CreateEditUserDialog :user_type="user_type" :dialogCreateEditUser="dialogCreateEditUser"
      @clicked="dialogCreateEditInternalUserEmit" :StoreObj="StoreObj"></CreateEditUserDialog>

    <v-card elevation="0" density="compact" :height="mainCardHeight" class="overflow-y-auto ml-2 mr-6" rounded="xl"
      color="#eef2f6">
      <v-card-text class="pa-2">
        <v-card density="compact" elevation="0" rounded="xl" class="ma-2">
          <v-card-text class="pa-0">
            <v-row no-gutters align="center">
              <v-col cols="12" xs="12" sm="12" md="12">
                <v-toolbar density="compact" elevation="0" class="ma-2" color="white" height="60">
                  <div class="heading2 ml-3 my-1">
                    <v-tabs left hide-slider color="white" v-model="userManagementTab">
                      <v-tab v-for="(tabItem, tabIndex) in tabItems" :key="tabIndex" class="text-capitalize"
                        selected-class="bg-primary">{{ tabItem }}
                        <!-- <v-icon size="small" class="mx-1 mt-1" @click="refreshMethod"
                    >mdi-refresh</v-icon
                  > -->
                      </v-tab>
                    </v-tabs>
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
                    @click="openDialog('CREATE_USER')"><v-icon class="mr-1">mdi-plus</v-icon>{{
                      userManagementTab === 0
                        ? "Create admin"
                        : "Create Cafe crew"
                    }}
                  </v-btn>
                </v-toolbar>
              </v-col>
              <v-col cols="12" xs="12" sm="12" md="12">
                <v-card elevation="0" density="compact">
                  <v-divider></v-divider>
                  <v-skeleton-loader type="table-row@12" :loading="overlay">
                    <v-data-table density="compact" elevation="0" :search="search" :headers="headers" :items="userManagementTab === 0
                      ? getAllListAdmins
                      : getAllListManagers
                      " :height="tableHeight" class="overflow-y-auto" items-per-page="15" :no-data-text="noDataText">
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
                      <template v-slot:[`item.user_name`]="{ item }">
                        <!-- <div class="d-flex align-center"> -->
                        <!-- <v-avatar size="30" class="mx-1">
                          <v-img alt="John" :src="item.avatar"></v-img>
                        </v-avatar> -->
                        <div class="fontVariant2 mx-1">
                          {{ item.user_name }}
                        </div>
                        <!-- </div> -->
                      </template>
                      <template v-slot:[`item.user_email_id`]="{ item }">
                        <div class="fontVariant2">
                          {{ item.user_email_id }}
                        </div>
                      </template>
                      <template v-slot:[`item.user_type`]="{ item }">
                        <div class="fontVariant2">
                          {{ item.user_type }}
                        </div>
                      </template>

                      <template v-slot:[`item.contact_number`]="{ item }">
                        <div class="fontVariant2">
                          {{ item.country_code }} {{ item.contact_number }}
                        </div>
                      </template>

                      <template v-slot:[`item.user_status`]="{ item }">
                        <v-chip :color="item.user_status === 'ACTIVE' ? 'green' : 'red'
                          ">
                          <div class="fontVariant2">
                            {{ item.user_status }}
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
                              'EDIT_USER',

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
import Snackbar from "@/components/Extras/Snackbar.vue";
import CreateEditUserDialog from "@/components/Users/Dialogs/CreateEditUserDialog.vue";
import { getAllListUsers } from "@/mixins/Users/getAllListUsers";
import { getCurrentUserDetails } from "@/mixins/Extras/getCurrentUserDetails";
import { formateEphochDate } from "@/mixins/Extras/formateEphochDate";
export default {
  components: {
    Overlay,
    Snackbar,
    CreateEditUserDialog,
  },
  mixins: [getAllListUsers, getCurrentUserDetails, formateEphochDate],
  data() {
    return {
      acccessDenied:
        "Access denied. Please contact the administrator for assistance.",
      getAllListUsersArray: [],
      getAllListManagers: [],
      getAllListAdmins: [],
      user_type: "",
      SnackBarComponent: {},
      StoreObj: {},
      dialogCreateEditUser: false,
      userManagementTab: null,
      search: "",
      overlay: false,
      noDataText: "",
      tableHeight: 0,
      mainCardHeight: 0,
      getCurrentUserObject: {},
      headers: [
        { title: "#", value: "sl_no" },
        { title: "Created on", value: "added_on" },
        {
          title: "User Name",
          value: "user_name",
        },
        { title: "Email", value: "user_email_id" },
        { title: "Contact no", value: "contact_number" },
        { title: "User type", value: "user_type" },
        { title: "Status", value: "user_status" },
        { title: "Actions", value: "actions" },
      ],
      tabItems: ["Admins", "Cafe crew"],
    };
  },

  async mounted() {
    await this.refreshMethod();
  },

  watch: {
    async userManagementTab(value) {
      //console.log("tab", value);
      if (value === 0) {
        this.getCurrentUserObject = {};
        this.getCurrentUserObject = this.$store.getters.getCurrentUserDetails;
        await this.getAllListUsersMethod("ADMIN");
      } else if (value === 1) {
        this.getCurrentUserObject = {};
        this.getCurrentUserObject = this.$store.getters.getCurrentUserDetails;
        await this.getAllListUsersMethod("MANAGER");
      }
    },
  },
  methods: {
    async refreshMethod() {
      this.mainCardHeight = window.innerHeight - 105;
      this.tableHeight = window.innerHeight - 265;

      if (this.userManagementTab == null) {
        this.userManagementTab = 0;
      }
    },

    openDialog(action, item) {
      //console.log("openDialog", action, item);
      switch (action) {
        case "CREATE_USER":
          this.StoreObj.action = action;
          this.dialogCreateEditUser = true;
          this.userManagementTab === 0
            ? (this.user_type = "ADMIN")
            : (this.user_type = "MANAGER");
          break;

        case "EDIT_USER":
          this.StoreObj = item;
          this.StoreObj.action = action;
          this.dialogCreateEditUser = true;

          break;

        default:
        //console.log("No valid action provided.");
      }
    },
    async dialogCreateEditInternalUserEmit(toggle) {
      this.dialogCreateEditUser = false;
      if (toggle === 2) {
        this.userManagementTab === 0
          ? await this.getAllListUsersMethod("ADMIN")
          : await this.getAllListUsersMethod("MANAGER");
      }
    },
  },
};
</script>
