<template>
     <div>
          <Overlay :overlay="overlay" />
          <Snackbar :SnackBarComponent="SnackBarComponent"></Snackbar>
          <v-dialog density="compact" elevation="0" persistent :model-value="dialogRefundAmount" max-width="400">
               <v-card density="compact" elevation="0" rounded="lg">
                    <v-toolbar density="compact" elevation="0" color="primary" rounded="lg">
                         <div class="fontVariant2 ml-3">Refund Amount</div>
                         <v-spacer></v-spacer>
                         <v-icon @click="dialogRefundAmountEmit(1)" class="mr-2" size="small">mdi-close</v-icon>
                    </v-toolbar>

                    <v-card-text class="pa-2">
                         <v-card density="compact" elevation="0">
                              <div class="text-center">
                                   <v-icon color="primary" size="50" class="mt-2">mdi-redo</v-icon>
                                   <div class="fontVariant2">
                                        Are you sure want Refund <br />
                                        Amount of
                                        <b class="text-primary"> {{ StoreObj.final_amount }}</b> ?
                                   </div>
                              </div>
                              <v-card-actions>
                                   <v-spacer></v-spacer>
                                   <v-btn variant="outlined" color="primary" size="small"
                                        class="fontVariant1 rounded-lg"
                                        @click="dialogRefundAmountEmit(1)">Cancel</v-btn>
                                   <v-btn class="fontVariant1 rounded-lg" color="primary" size="small" variant="flat"
                                        :loading="buttonLoading" @click="refundBookedAmountMethod">
                                        Confirm</v-btn>
                              </v-card-actions>
                         </v-card>
                    </v-card-text>
               </v-card>
          </v-dialog>
     </div>
</template>
<script>
import Overlay from "@/components/Extras/Overlay.vue";
import Snackbar from "@/components/Extras/Snackbar.vue";
import { refundBookedAmount } from "@/graphql/mutations";
import { generateClient } from "aws-amplify/api";
const client = generateClient();
export default {
     props: {
          dialogRefundAmount: Boolean,
          StoreObj: Object,
     },
     components: {
          Overlay,
          Snackbar,
     },
     data() {
          return {
               buttonLoading: false,
               overlay: false,
               SnackBarComponent: {},
          };
     },
     watch: {
          dialogRefundAmount(value) {
               if (value) {
                    console.log("this.StoreObj", this.StoreObj);
               }
          },
     },
     methods: {
          async refundBookedAmountMethod() {
               this.buttonLoading = true;
               try {
                    const result = await client.graphql({
                         query: refundBookedAmount,
                         variables: {
                              input: {
                                   sloth_id: this.StoreObj.sloth_id,
                                   sloth_status: "REFUNDED",
                                   final_amount: this.StoreObj.final_amount,
                              },
                         },
                    });
                    const resultObj = JSON.parse(result.data.refundBookedAmount);
                    if (resultObj.Status === "Success") {
                         this.SnackBarComponent = {
                              SnackbarVmodel: true,
                              SnackbarColor: "green",
                              Top: true,
                              SnackbarText: resultObj.Status_Message,
                         };
                         this.dialogRefundAmountEmit(2);
                    }
               } catch (error) {
                    this.SnackBarComponent = {
                         SnackbarVmodel: true,
                         SnackbarColor: "error",
                         Top: true,
                         SnackbarText: error.errors[0].message || error,
                    };
               } finally {
                    this.buttonLoading = false;
               }
          },

          dialogRefundAmountEmit(toggle) {
               this.$emit("clicked", toggle);
          },
     },
};
</script>
