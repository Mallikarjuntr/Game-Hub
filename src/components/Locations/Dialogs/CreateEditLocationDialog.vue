<template>
  <div>
    <Snackbar :SnackBarComponent="SnackBarComponent"></Snackbar>
    <v-dialog
      density="compact"
      elevation="0"
      persistent
      max-width="400"
      :model-value="dialogCreateEditLocation"
    >
      <v-card density="compact" elevation="0" class="" rounded="lg">
  
        <Overlay :overlay="overlay" />
        <v-toolbar density="compact" elevation="0" color="primary" rounded="lg">
          <div class="fontVariant2 ml-3">
            {{
              StoreObj.action === "CREATE_LOCATION"
                ? "Create location"
                : "Edit Location"
            }}
          </div>
          <v-spacer></v-spacer>
          <v-icon
            size="small"
            class="mr-4"
            @click="dialogCreateEditLocationEmit(1)"
            >mdi-close</v-icon
          >
        </v-toolbar>
        <v-card-text class="pa-2">
          <v-card density="compact" elevation="0">
            <v-form ref="form">
              <v-row no-gutters align="center">
                <v-col cols="12" sm="12" md="12" class="pa-0 mt-1">
                  <v-text-field
                    density="compact"
                    variant="outlined"
                    elevation="0"
                    color="primary"
                    label="Location name*"
                    v-model="Location.location_name"
                    class="mx-2 field_label_size field_font field_height"
                    :rules="[(v) => !!v || 'Required']"
                  ></v-text-field>
                </v-col>

                <v-col cols="12" sm="12" md="12" class="pa-0 mt-1">
                  <v-textarea
                    density="compact"
                    variant="outlined"
                    elevation="0"
                    color="primary"
                    label="Address*"
                    v-model="Location.location_address"
                    class="mx-2 field_label_size field_font"
                    :rules="[(v) => !!v || 'Required']"
                  ></v-textarea>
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
                @click="dialogCreateEditLocationEmit(1)"
                :disabled="buttonLoading"
                >Cancel</v-btn
              >
              <v-btn
                class="fontVariant1 rounded-lg"
                color="primary"
                size="small"
                variant="flat"
                :loading="buttonLoading"
                @click="validateMethod"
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
import { createLocation, editLocation } from "@/graphql/mutations";
import { generateClient } from "aws-amplify/api";
const client = generateClient();
export default {
  props: {
    dialogCreateEditLocation: Boolean,
    StoreObj: Object,
  },

  data() {
    return {
      overlay: false,
      buttonLoading: false,
      Location: {
        location_id: "",
        location_name: "",
        location_address: "",
        user_id: "",
      },
      SnackBarComponent: {},
    };
  },
  components: {
    Overlay,
    Snackbar,
  },

  watch: {
    async dialogCreateEditLocation(value) {
      if (value) {
        if (this.StoreObj.action === "EDIT_LOCATION") {
          this.Location = {
            location_id: this.StoreObj.location_id,
            location_name: this.StoreObj.location_name,
            location_address: this.StoreObj.location_address,
          };
        }
      }
    },
  },
  methods: {
    async validateMethod() {
      let isValid = await this.$refs.form.validate();
      if (isValid.valid) {
        //console.log("this.Location", this.Location);
        await this.callApiMethod();
      } else {
        //console.log("this.Location", this.Location);
        this.SnackBarComponent = {
          SnackbarVmodel: true,
          SnackbarColor: "error",
          Top: true,
          SnackbarText: "Fields marked with asterisks (*) are mandatory",
        };
      }
    },

    async callApiMethod() {
      this.buttonLoading = true;
      const mutationName =
        this.StoreObj.action === "CREATE_LOCATION"
          ? createLocation
          : editLocation;
      const mutationResult =
        this.StoreObj.action === "CREATE_LOCATION"
          ? "createLocation"
          : "editLocation";
      try {
        var inputParams = {
          location_id:
            this.StoreObj.action === "EDIT_LOCATION"
              ? this.Location.location_id
              : undefined,
          location_name: this.Location.location_name,
          location_address: this.Location.location_address,
          
          user_id:
            this.StoreObj.action === "CREATE_LOCATION"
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
        //console.log("result of callApiMethod", result);
        let successMsg = JSON.parse(result.data[mutationResult]);
        if (successMsg.Status === "Success") {
          this.dialogCreateEditLocationEmit(2);
          this.SnackBarComponent = {
            SnackbarVmodel: true,
            SnackbarColor: "green",
            Top: true,
            SnackbarText: successMsg.Status_Message,
          };
         
        }
      } catch (error) {
        //console.log("error in callApiMethod", error);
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
    dialogCreateEditLocationEmit(toggle) {
      this.$refs.form.reset();
      this.$emit("clicked", toggle);
    },
  },
};
</script>
