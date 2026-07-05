<template>
  <div>
    <Snackbar :SnackBarComponent="SnackBarComponent"></Snackbar>

    <v-dialog
      density="compact"
      elevation="0"
      persistent
      max-width="500"
      :model-value="dialogCreateEditCenter"
    >
      <v-card density="compact" elevation="0" class="" rounded="lg">
        <Overlay :overlay="overlay" />
        <v-toolbar density="compact" elevation="0" color="primary" rounded="lg">
          <div class="fontVariant2 ml-3">
            {{
              centerStoreObj.action === "CREATE_CENTER"
                ? "Create center"
                : "Edit Center"
            }}
          </div>
          <v-spacer></v-spacer>
          <v-icon
            size="small"
            class="mr-4"
            @click="dialogCreateEditCenterEmit(1)"
            >mdi-close</v-icon
          >
        </v-toolbar>
        <v-card-text class="pa-2">
          <v-card density="compact" elevation="0">
            <v-form ref="form">
              <v-row no-gutters align="center">
                <v-col cols="12" sm="12" md="4" class="pa-0 mt-2">
                  <v-text-field
                    density="compact"
                    variant="outlined"
                    elevation="0"
                    color="primary"
                    v-model="Center.center_code"
                    label="Center Code*"
                    class="mx-2 field_label_size field_font field_height"
                    :rules="[(v) => !!v || 'Required']"
                  ></v-text-field>
                </v-col>

                <v-col cols="12" sm="12" md="8" class="pa-0 mt-1">
                  <v-text-field
                    density="compact"
                    variant="outlined"
                    elevation="0"
                    color="primary"
                    label="Center name*"
                    v-model="Center.center_name"
                    class="mx-2 field_label_size field_font field_height"
                    :rules="[(v) => !!v || 'Required']"
                  ></v-text-field>
                </v-col>

                <v-col cols="12" sm="12" xs="12" md="4" class="pa-0 mt-2">
                  <v-select
                    color="primary"
                    density="compact"
                    variant="outlined"
                    v-model="Center.country_code"
                    :items="GetCountryCodes"
                    label="Country code*"
                    item-value="dial_code"
                    item-title="name"
                    class="mx-2 field_height field_label_size field_font"
                    :rules="[(v) => !!v || 'Required']"
                    :item-props="itemProps"
                  >
                    <template v-slot:selection="{ props, item }">
                      <div v-bind="props" class="fontVariant2 cursorPointer">
                        {{ item.raw.dial_code }}
                      </div>
                    </template>
                  </v-select>
                </v-col>

                <v-col cols="12" sm="12" xs="12" md="8" class="pa-0 mt-2">
                  <v-text-field
                    color="primary"
                    density="compact"
                    variant="outlined"
                    class="mx-2 field_height field_label_size field_font"
                    label="Mobile Number*"
                    v-model="Center.contact_number"
                    :rules="[
                      (v) => !!v || 'Required',
                      (v) =>
                        /^(?:(?:[1-9][0-9]*)|0)$/.test(v) ||
                        'Invalid Contact Number',
                      (v) => (v && v.length > 9) || 'Minimum 10 Digits',
                      (v) => (v && v.length < 11) || 'Maximum 10 Digits',
                    ]"
                  ></v-text-field>
                </v-col>

                <v-col cols="12" sm="12" xs="12" md="12" class="pa-0 mt-2">
                  <v-select
                    color="primary"
                    density="compact"
                    variant="outlined"
                    v-model="Center.user_email_id"
                    :items="getAllListManagers"
                    label="Manager name*"
                    item-value="user_email_id"
                    item-title="user_name"
                    class="mx-2 field_height field_label_size field_font"
                    :rules="[(v) => !!v || 'Required']"
                  >
                    <template v-slot:selection="{ props, item }">
                      <div v-bind="props" class="fontVariant2 cursorPointer">
                        {{ item.raw.user_name }}
                      </div>
                    </template>
                  </v-select>
                </v-col>
                <v-col cols="12" sm="12" md="4" class="pa-0 mt-1">
                  <v-text-field
                    density="compact"
                    variant="outlined"
                    elevation="0"
                    color="primary"
                    label="Zip code*"
                    v-model="Center.center_zip_code"
                    class="mx-2 field_label_size field_font field_height"
                    :rules="[(v) => !!v || 'Required']"
                  ></v-text-field>
                </v-col>

                <v-col cols="12" sm="12" md="8" class="pa-0 mt-1">
                  <v-select
                    density="compact"
                    variant="outlined"
                    elevation="0"
                    color="primary"
                    label="Center location*"
                    v-model="Center.location_id"
                    :items="getAllListLocationsArray"
                    item-title="location_name"
                    item-value="location_id"
                    class="mx-2 field_label_size field_font field_height"
                    :rules="[(v) => !!v || 'Required']"
                  ></v-select>
                </v-col>
              </v-row>
            </v-form>

            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn
                variant="outlined"
                color="primary"
                size="small"
                class="fontVariant1 rounded-lg"
                @click="dialogCreateEditCenterEmit(1)"
                :disabled="buttonLoading"
                >Cancel</v-btn
              >
              <v-btn
                class="fontVariant1 rounded-lg"
                color="primary"
                size="small"
                variant="flat"
                :loading="buttonLoading"
                @click="validateCreateEditCenterDialog"
                >Confirm</v-btn
              >
            </v-card-actions>
          </v-card></v-card-text
        >
      </v-card>
    </v-dialog>
  </div>
</template>
<script>
import Snackbar from "@/components/Extras/Snackbar.vue";
import Overlay from "@/components/Extras/Overlay.vue";
import { getAllListUsers } from "@/mixins/Users/getAllListUsers";
import { getAllListLocations } from "@/mixins/Locations/getAllListLocations";
import getcountry from "@/JsonFiles/CountryList.json";
import { createCenter, editCenter } from "@/graphql/mutations";
import { generateClient } from "aws-amplify/api";
const client = generateClient();
export default {
  props: {
    dialogCreateEditCenter: Boolean,
    centerStoreObj: Object,
  },
  mixins: [getAllListUsers, getAllListLocations],
  data() {
    return {
      overlay: false,
      buttonLoading: false,
      getAllListManagers: [],
      getAllListLocationsArray: [],
      GetCountryCodes: [],
      Center: {
        center_id: "",
        center_code: "",
        center_name: "",
        country_code: "",
        contact_number: "",
        user_email_id: "",
        center_zip_code: "",
        location_name: "",
        location_id: "",
        user_id: "",
      },
      SnackBarComponent: {},
    };
  },
  components: {
    Overlay,
    Snackbar,
  },

  mounted() {
    this.GetCountryCodes = getcountry;
  },
  watch: {
    async dialogCreateEditCenter(value) {
      if (value) {
        console.log("centerStoreObj",this.centerStoreObj);
        this.Center.country_code = "+91";
        Promise.all([
          await this.getAllListUsersMethod("MANAGER"),
          await this.getAllListLocationsMethod(),
        ]);
        if (this.centerStoreObj.action === "EDIT_CENTER") {
          this.Center = {
            center_id: this.centerStoreObj.center_id,
            center_code: this.centerStoreObj.center_code,
            center_name: this.centerStoreObj.center_name,
            country_code: this.centerStoreObj.country_code,
            contact_number: this.centerStoreObj.contact_number,
            user_email_id: this.centerStoreObj.user_email_id,
            center_zip_code: this.centerStoreObj.center_zip_code,
            location_name: this.centerStoreObj.location_name,
            location_id: this.centerStoreObj.location_id,
          };
        }
      }
    },
    "Center.location_id": function (value) {
      if (value) {
        let selectedItem = this.getAllListLocationsArray.find(
          (item) => item.location_id === value
        );
        console.log("selectedItem", selectedItem);
        this.Center.location_name = selectedItem.location_name;
      } else {
        console.log("No value provided for location_id");
      }
    },
  },
  methods: {
    itemProps(item) {
      return {
        title: item.name,
        subtitle: item.dial_code,
      };
    },
    async validateCreateEditCenterDialog() {
      let isValid = await this.$refs.form.validate();
      if (isValid.valid) {
        //console.log("this.Center", this.Center);
        await this.createEditCenterMethod();
      } else {
        //console.log("this.Center", this.Center);
        this.SnackBarComponent = {
          SnackbarVmodel: true,
          SnackbarColor: "error",
          Top: true,
          SnackbarText: "Fields marked with asterisks (*) are mandatory",
        };
      }
    },

    async createEditCenterMethod() {
      this.buttonLoading = true;
      const mutationName =
        this.centerStoreObj.action === "CREATE_CENTER"
          ? createCenter
          : editCenter;
      const mutationResult =
        this.centerStoreObj.action === "CREATE_CENTER"
          ? "createCenter"
          : "editCenter";
      try {
        var inputParams = {
          center_id:
            this.centerStoreObj.action === "EDIT_CENTER"
              ? this.Center.center_id
              : undefined,

          center_code: this.Center.center_code,
          center_name: this.Center.center_name,
          country_code: this.Center.country_code,
          contact_number: this.Center.contact_number,
          user_email_id: this.Center.user_email_id,
          center_zip_code: this.Center.center_zip_code,
          location_name: this.Center.location_name,
          location_id: this.Center.location_id,
          user_id:
            this.centerStoreObj.action === "CREATE_CENTER"
              ? this.$store.getters.getCurrentUserDetails.user_id
              : undefined,
        };
        //console.log("inputParams 1111", inputParams);
        let result = await client.graphql({
          query: mutationName,
          variables: {
            input: inputParams,
          },
        });
        //console.log("result of createEditCenterMethod", result);
        let successMsg = JSON.parse(result.data[mutationResult]);
        if (successMsg.Status === "Success") {
          this.dialogCreateEditCenterEmit(2);
          this.SnackBarComponent = {
            SnackbarVmodel: true,
            SnackbarColor: "green",
            Top: true,
            SnackbarText: successMsg.Status_Message,
          };
        }
      } catch (error) {
        //console.log("error in createEditCenterMethod", error);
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
    dialogCreateEditCenterEmit(toggle) {
      this.$refs.form.reset();
      this.$emit("clicked", toggle);
    },
  },
};
</script>
