<template>
     <div>
       <Snackbar :SnackBarComponent="SnackBarComponent"></Snackbar>
       <v-dialog
         elevation="0"
         density="compact"
         persistent
         :model-value="dialogCreateEditUser"
         max-width="400"
       >
         <v-card density="compact" elevation="0" class="" rounded="lg">
           <v-toolbar density="compact" elevation="0" color="primary" rounded="lg">
             <div
               class="fontVariant2 ml-3"
               v-if="StoreObj.action === 'CREATE_USER'"
             >
               {{ user_type === "ADMIN" ? " Create admin" : "Create cafe crew" }}
             </div>
             <div class="fontVariant2 ml-3" v-else>
               {{ user_type === "ADMIN" ? " Edit admin" : "Edit cafe crew" }}
             </div>
             <v-spacer></v-spacer>
             <v-icon
               @click="dialogCreateEditInternalUserEmit(1)"
               class="mr-4"
               size="small"
               :disabled="buttonLoading"
               >mdi-close</v-icon
             >
           </v-toolbar>
           <v-card-text class="pa-2">
             <v-card density="compact" elevation="0">
               <v-form ref="form">
                 <v-row no-gutters align="center">
                   <v-col cols="12" sm="12" md="12" class="pa-0 mt-2">
                     <v-text-field
                       density="compact"
                       variant="outlined"
                       elevation="0"
                       color="primary"
                       label="User Name*"
                       v-model="user.user_name"
                       :rules="[
                         (v) => !!v || 'Required',
                         (v) =>
                           /^(?=[a-zA-Z 0-9@._%+-]{0,100}$)[ a-z A-Z ]{0,100}$/.test(
                             v
                           ) || 'Invalid',
                       ]"
                       class="mx-2 mt-2 field_label_size field_font field_height"
                     ></v-text-field>
                   </v-col>
                   <v-col cols="12" sm="12" md="12" class="pa-0 mt-1">
                     <v-text-field
                       :readonly="StoreObj.action === 'EDIT_USER'"
                       density="compact"
                       variant="outlined"
                       elevation="0"
                       color="primary"
                       label="User EmailId*"
                       v-model="user.user_email_id"
                       :rules="[
                         (v) => !!v || 'Email is required',
                         (v) => /^\S+@\S+\.\S+$/.test(v) || 'Invalid email format',
                       ]"
                       class="mx-2 mt-2 field_label_size field_font field_height"
                     ></v-text-field>
                   </v-col>
                   <v-col cols="12" sm="12" xs="12" md="4" class="pa-0 mt-2">
                     <!--   :disabled="user.country_code !== ''" -->
                     <v-select
                       color="primary"
                       density="compact"
                       variant="outlined"
                       v-model="user.country_code"
                       :items="GetCountryCodes"
                       label="Country code*"
                       item-value="dial_code"
                       item-title="name"
                       class="mx-2 field_height field_label_size field_font"
                       :rules="[(v) => !!v || 'Required']"
                       :item-props="itemProps"
                     >
                       <!-- <template v-slot:item="{ props, item }">
                         <div
                           v-bind="props"
                           class="mx-5 fontVariant2 cursorPointer hover_SelectedItem"
                         >
                           {{ item.raw.name }}({{ item.raw.dial_code }})
                         </div>
                       </template> -->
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
                       v-model="user.contact_number"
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
                 </v-row>
               </v-form>
               <v-card-actions>
                 <v-spacer></v-spacer>
                 <v-btn
                   variant="outlined"
                   color="primary"
                   size="small"
                   class="fontVariant1 rounded-lg"
                   @click="dialogCreateEditInternalUserEmit(1)"
                   :disabled="buttonLoading"
                   >Cancel</v-btn
                 >
                 <v-btn
                   class="fontVariant1 rounded-lg"
                   color="primary"
                   size="small"
                   variant="flat"
                   :loading="buttonLoading"
                   @click="validatecreateInternalUserMethod"
                   >Confirm</v-btn
                 >
               </v-card-actions>
             </v-card>
           </v-card-text>
         </v-card>
       </v-dialog>
     </div>
   </template>
   <script>
   import { createUser, updateUser } from "@/graphql/mutations";
   import { generateClient } from "aws-amplify/api";
   const client = generateClient();
   import getcountry from "@/JsonFiles/CountryList.json";
   import Snackbar from "@/components/Extras/Snackbar.vue";
   
   export default {
     props: {
       dialogCreateEditUser: Boolean,
       StoreObj: Object,
       user_type: String,
     },
     data() {
       return {
         buttonLoading: false,
         SnackBarComponent: {},
         GetCountryCodes: [],
         user: {
           user_profile_pic: "",
           user_name: "",
           user_email_id: "",
           organisation_id: "",
           contact_number: "",
           country_code: "",
           user_document: "",
           creator_user_email_id: "",
           creator_user_id: "",
         },
         UserTypes: [
           { Name: "MANAGER", Value: "MANAGER" },
           { Name: "GAMER", Value: "GAMER" },
         ],
       };
     },
     components: {
       Snackbar,
     },
     watch: {
       dialogCreateEditUser(value) {
         if (value) {
           //console.log("StoreObj", this.StoreObj);
           if (this.StoreObj.action == "EDIT_USER") {
             this.user = {
               user_id: this.StoreObj.user_id,
               user_name: this.StoreObj.user_name,
               user_email_id: this.StoreObj.user_email_id,
               contact_number: this.StoreObj.contact_number,
               country_code: this.StoreObj.country_code,
               user_status: this.StoreObj.user_status,
               user_type: this.StoreObj.user_type,
             };
           } else {
             this.user.country_code = "+91";
           }
         }
       },
     },
     mounted() {
       this.GetCountryCodes = getcountry;
     },
     methods: {
       itemProps(item) {
         return {
           title: item.name,
           subtitle: item.dial_code,
         };
       },
       async validatecreateInternalUserMethod() {
         let isValid = await this.$refs.form.validate();
         if (isValid.valid) {
           await this.createEditInternalUserMethod();
         } else {
           this.SnackBarComponent = {
             SnackbarVmodel: true,
             SnackbarColor: "error",
             Top: true,
             SnackbarText: "Fields marked with asterisks (*) are mandatory",
           };
         }
       },
       async createEditInternalUserMethod() {
         this.buttonLoading = true;
         try {
           const mutationName =
             this.StoreObj.action === "CREATE_USER"
               ? createUser
               : updateUser;
           const mutationResult =
             this.StoreObj.action === "CREATE_USER"
               ? "createUser"
               : "updateUser";
           let result = await client.graphql({
             query: mutationName,
             variables: {
               input: {
                 user_id:
                   this.StoreObj.action === "EDIT_USER"
                     ? this.user.user_id
                     : undefined,
                 user_email_id:
                   this.StoreObj.action === "CREATE_USER"
                     ? this.user.user_email_id.trim()
                     : undefined,
                 // creator_user_id:
                 //   this.$store.getters.getCurrentUserDetails.user_id,
                 user_name: this.user.user_name,
                 country_code: this.user.country_code,
                 contact_number: this.user.contact_number,
                 user_status:
                   this.StoreObj.action === "CREATE_USER"
                     ? "ACTIVE"
                     : undefined,
                 user_type:
                   this.StoreObj.action === "CREATE_USER"
                     ? this.user_type
                     : undefined,
               },
             },
           });
           //console.log("result of createEditInternalUserMethod ", result);
           let successMsg = JSON.parse(result.data[mutationResult]);
           if (successMsg.Status == "Success") {
             this.dialogCreateEditInternalUserEmit(2);
             this.SnackBarComponent = {
               SnackbarVmodel: true,
               SnackbarColor: "green",
               Top: true,
               SnackbarText: successMsg.Status_Message,
             };
           }
         } catch (error) {
           //console.log("error in createEditInternalUserMethod", error);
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
       dialogCreateEditInternalUserEmit(toggle) {
         this.$refs.form.reset();
         this.$emit("clicked", toggle);
       },
     },
   };
   </script>
   