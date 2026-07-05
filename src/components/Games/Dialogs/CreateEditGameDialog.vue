<template>
  <div>
    <Snackbar :SnackBarComponent="SnackBarComponent"></Snackbar>
    <v-dialog
      density="compact"
      elevation="0"
      persistent
      max-width="400"
      :model-value="dialogCreateEditGame"
    >
      <v-card density="compact" elevation="0" class="" rounded="lg">
        <Overlay :overlay="overlay" />
        <v-toolbar density="compact" elevation="0" color="primary" rounded="lg">
          <div class="fontVariant2 ml-3">
            {{
              StoreObj.action === "CREATE_GAME" ? "Create game" : "Edit Game"
            }}
          </div>
          <v-spacer></v-spacer>
          <v-icon size="small" class="mr-4" @click="dialogCreateEditGameEmit(1)"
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
                    label="Game name*"
                    v-model="Game.game_name"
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
                    label="Game description*"
                    v-model="Game.game_description"
                    class="mx-2 field_label_size field_font"
                    :rules="[(v) => !!v || 'Required']"
                  ></v-textarea>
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
                    v-model="Game.center_id"
                    :rules="[(v) => !!v || 'Required']"
                  >
                  </v-select>
                </v-col>

                <v-col cols="12" sm="12" md="12" class="pa-0 mt-1">
                  <v-select
                    variant="outlined"
                    elevation="0"
                    density="compact"
                    class="mx-2 field_height field_label_size field_font"
                    color="primary"
                    label="Device*"
                    :items="getAllListDevicesArray"
                    item-title="device_name"
                    item-value="device_id"
                    v-model="Game.device_id"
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
                @click="dialogCreateEditGameEmit(1)"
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
import { getAllListDevices } from "@/mixins/Devices/getAllListDevices";
import { addGame, editGame } from "@/graphql/mutations";
import { generateClient } from "aws-amplify/api";
const client = generateClient();
export default {
  props: {
    dialogCreateEditGame: Boolean,
    StoreObj: Object,
  },
  components: {
    Overlay,
    Snackbar,
  },
  mixins: [getAllListCenters, getAllListDevices],
  data() {
    return {
      overlay: false,
      buttonLoading: false,
      getAllListCentersArray: [],
      getAllListDevicesArray: [],
      Game: {
        device_id: "",
        center_id: "",
        game_name: "",
        game_description: "",
        game_id: "",
      },
      SnackBarComponent: {},
    };
  },

  watch: {
    async dialogCreateEditGame(value) {
      if (value) {
        await this.getAllListCentersMethod();
        if (this.StoreObj.action === "EDIT_GAME") {
          this.Game = {
            device_id: this.StoreObj.device_id,
            game_name: this.StoreObj.game_name,
            game_description: this.StoreObj.game_description,
            game_id: this.StoreObj.game_id,
            center_id: this.StoreObj.center_id,
          };
        }
      }
    },
    async "Game.center_id"(value) {
      if (value) {
        await this.getAllListDevicesMethod(value);
      }
    },
  },
  methods: {
    async validateMethod() {
      let isValid = await this.$refs.form.validate();
      if (isValid.valid) {
        console.log("this.Game", this.Game);
       await this.callApiMethod();
      } else {
        //console.log("this.Game", this.Game);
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
        this.StoreObj.action === "CREATE_GAME" ? addGame : editGame;
      const mutationResult =
        this.StoreObj.action === "CREATE_GAME" ? "addGame" : "editGame";
      try {
        var inputParams = {
          device_id: this.Game.device_id,

          game_name: this.Game.game_name,
          game_description: this.Game.game_description,
          center_id: this.Game.center_id,
          game_id:
            this.StoreObj.action === "EDIT_GAME"
              ? this.Game.game_id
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
          this.dialogCreateEditGameEmit(2);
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
    dialogCreateEditGameEmit(toggle) {
      this.$refs.form.reset();
      this.$emit("clicked", toggle);
    },
  },
};
</script>
