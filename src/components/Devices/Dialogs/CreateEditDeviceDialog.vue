<template>
  <div>
    <Snackbar :SnackBarComponent="SnackBarComponent"></Snackbar>
    <v-dialog
      density="compact"
      elevation="0"
      persistent
      max-width="400"
      :model-value="dialogCreateEditDevice"
    >
      <v-card density="compact" elevation="0" class="" rounded="lg">
        <Overlay :overlay="overlay" />
        <v-toolbar density="compact" elevation="0" color="primary" rounded="lg">
          <div class="fontVariant2 ml-3">
            {{
              StoreObj.action === "CREATE_DEVICE"
                ? "Create device"
                : "Edit Device"
            }}
          </div>
          <v-spacer></v-spacer>
          <v-icon
            size="small"
            class="mr-4"
            @click="dialogCreateEditDeviceEmit(1)"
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
                    label="Device name*"
                    v-model="Device.device_name"
                    class="mx-2 field_label_size field_font field_height"
                    :rules="[(v) => !!v || 'Required']"
                  ></v-text-field>
                </v-col>

                <v-col cols="12" sm="12" md="12" class="pa-0 mt-1">
                  <v-text-field
                    type="number"
                    density="compact"
                    variant="outlined"
                    elevation="0"
                    color="primary"
                    label="Device capacity*"
                    v-model.number="Device.device_capacity"
                    class="mx-2 field_label_size field_font field_height"
                    :rules="[(v) => !!v || 'Required']"
                  ></v-text-field>
                </v-col>

                <v-col cols="12" sm="12" md="12" class="pa-0 mt-1">
                  <v-text-field
                    type="number"
                    density="compact"
                    variant="outlined"
                    elevation="0"
                    color="primary"
                    label="Device price*"
                    v-model.number="Device.device_price"
                    class="mx-2 field_label_size field_font field_height"
                    :rules="[(v) => !!v || 'Required']"
                  ></v-text-field>
                </v-col>

                <v-col cols="12" sm="12" md="12" class="pa-0 mt-1">
                  <v-select
                    variant="outlined"
                    elevation="0"
                    density="compact"
                    class="mx-2 field_height field_label_size field_font"
                    color="primary"
                    label="Center*"
                    :items="getAllListCentersArray"
                    item-title="center_name"
                    item-value="center_id"
                    v-model="Device.center_id"
                    :rules="[(v) => !!v || 'Required']"
                  >
                  </v-select>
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
                @click="dialogCreateEditDeviceEmit(1)"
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
import { getAllListCenters } from "@/mixins/Centers/getAllListCenters";
import { addDevice, editDevice } from "@/graphql/mutations";
import { generateClient } from "aws-amplify/api";
const client = generateClient();
export default {
  props: {
    dialogCreateEditDevice: Boolean,
    StoreObj: Object,
  },
  mixins: [getAllListCenters],
  data() {
    return {
      overlay: false,
      buttonLoading: false,
      getAllListCentersArray: [],
      Device: {
        device_id: "",
        device_name: "",
        device_capacity: "",
        device_price: "",
        center_id: "",
      },
      SnackBarComponent: {},
    };
  },
  components: {
    Overlay,
    Snackbar,
  },

  watch: {
    async dialogCreateEditDevice(value) {
      if (value) {
        await this.getAllListCentersMethod();
        if (this.StoreObj.action === "EDIT_DEVICE") {
          this.Device = {
            device_id: this.StoreObj.device_id,
            device_name: this.StoreObj.device_name,
            device_capacity: this.StoreObj.device_capacity,
            device_price: this.StoreObj.device_price,
            center_id: this.StoreObj.center_id,
          };
        }
      }
    },
  },
  methods: {
    async validateMethod() {
      let isValid = await this.$refs.form.validate();
      if (isValid.valid) {
        //console.log("this.Device", this.Device);
        await this.callApiMethod();
      } else {
        //console.log("this.Device", this.Device);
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
        this.StoreObj.action === "CREATE_DEVICE" ? addDevice : editDevice;
      const mutationResult =
        this.StoreObj.action === "CREATE_DEVICE" ? "addDevice" : "editDevice";
      try {
        var inputParams = {
          device_id:
            this.StoreObj.action === "EDIT_DEVICE"
              ? this.Device.device_id
              : undefined,
          device_name: this.Device.device_name,
          device_capacity: this.Device.device_capacity,
          center_id: this.Device.center_id,
          device_price: this.Device.device_price,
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
          this.dialogCreateEditDeviceEmit(2);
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
    dialogCreateEditDeviceEmit(toggle) {
      this.$refs.form.reset();
      this.$emit("clicked", toggle);
    },
  },
};
</script>
