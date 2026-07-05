<template>
  <v-app>
    <Snackbar :SnackBarComponent="SnackBarComponent"></Snackbar>
    <Overlay :overlay="overlay" />

    <v-main class="d-flex align-center justify-center whole-background">
      <v-container fluid>
        <v-row justify="center" align="center">
          <v-col cols="12" md="10" lg="8">
            <v-card elevation="12" class="rounded-xl overflow-hidden">
              <v-row no-gutters>
                <v-col cols="12" md="6" class="md-and-up-only mt-12">
                  <v-card
                    class="card-background"
                    elevation="0"
                    density="compact"
                  >
                  </v-card>
                </v-col>

                <v-col cols="12" md="6" class="pa-8">
                  <div align="center" class="ma-0 pa-0">
                    <v-img
                      width="157"
                      cover
                      src="@/assets/gameHubLogo.png"
                    ></v-img>
                  </div>
                  <v-window v-model="step" class="px-1">
                    <v-window-item :value="1">
                      <h1 class="mb-1 text-center">Welcome Back!</h1>
                      <p class="fontVariant3 mb-4 text-center">
                        Enter your email to get started
                      </p>
                      <v-form ref="form">
                        <v-text-field
                          color="primary"
                          label="Email Address*"
                          placeholder="Enter your email"
                          variant="outlined"
                          :rules="[
                      (v) => !!v || 'Email is required',
                      (v) => /^\S+@\S+\.\S+$/.test(v) || 'Invalid email format',
                    ]"
                          class="mb-4 fiel"
                          required
                          v-model="Login.EmailID"
                        >
                          <template v-slot:prepend-inner>
                            <div align="center">
                              <v-icon color="primary">mdi-email</v-icon>
                            </div>
                          </template>
                        </v-text-field>
                        <v-text-field
                          variant="outlined"
                          label="Password *"
                          color="primary"
                          :type="isPwd ? 'text' : 'password'"
                          @click:append-inner="isPwd = !isPwd"
                          required
                          :rules="[(v) => !!v || 'Password is required']"
                          v-model="Login.Password"
                        >
                          <template v-slot:prepend-inner>
                            <v-icon color="primary">mdi-lock</v-icon>
                          </template>
                          <template v-slot:append-inner>
                            <v-icon color="primary" @click="isPwd = !isPwd">{{
                              isPwd ? "mdi-eye" : "mdi-eye-off"
                            }}</v-icon>
                          </template>
                        </v-text-field>

                        <v-card-actions class="pa-0">
                          <v-checkbox
                            density="compact"
                            class="fontVariant2"
                            v-model="rememberme"
                            color="primary"
                            label="Remember Me"
                            :disabled="
                              Login.EmailID === '' && Login.Password === ''
                            "
                          />
                          <v-spacer></v-spacer>
                          <v-btn
                            size="small"
                            text
                            class="fontVariant1 mb-4"
                            color="primary text-capitalize fontVariant2"
                            @click="step = 3"
                            >Forgot Password ?</v-btn
                          >
                        </v-card-actions>
                        <v-btn
                          class="fontVariant3 rounded-lg"
                          block
                          size="large"
                          variant="flat"
                          :loading="loading"
                          color="primary"
                          @click="ValidateSignUpForm()"
                          >login</v-btn
                        >
                      </v-form>

                      <v-divider class="my-6"></v-divider>
                    </v-window-item>
                    <v-window-item :value="2">
                      <v-card-text>
                        <v-form ref="formCP" lazy-validation>
                          <v-text-field
                            variant="outlined"
                            density="compact"
                            color="primary"
                            class="field_height field_label_size field_font"
                            label="Enter New Password *"
                            :type="isPwdNew ? 'text' : 'password'"
                            @click:append-inner="isPwdNew = !isPwdNew"
                            required
                            :append-inner-icon="
                              isPwdNew ? 'mdi-eye' : 'mdi-eye-off'
                            "
                            prepend-inner-icon="mdi-lock"
                            :rules="[(v) => !!v || 'Password is required']"
                            v-model="Password.NewPassword"
                          ></v-text-field>
                          <v-text-field
                            class="field_height field_label_size field_font"
                            variant="outlined"
                            density="compact"
                            label="Confirm New Password *"
                            color="primary"
                            :type="isPwdConfirm ? 'text' : 'password'"
                            @click:append-inner="isPwdConfirm = !isPwdConfirm"
                            required
                            :append-inner-icon="
                              isPwdConfirm ? 'mdi-eye' : 'mdi-eye-off'
                            "
                            prepend-inner-icon="mdi-lock"
                            :rules="[(v) => !!v || 'Password is required']"
                            v-model="Password.ConfirmPassword"
                          ></v-text-field>
                        </v-form>
                      </v-card-text>
                      <v-card-actions class="pt-0 pb-8 px-4">
                        <v-btn
                          block
                          variant="flat"
                          :loading="loading"
                          tile
                          color="secondary"
                          @click="ValidateConfirmPasswordForm()"
                          >Login</v-btn
                        >
                      </v-card-actions>
                    </v-window-item>
                    <v-window-item :value="3">
                      <v-card-text>
                        <v-form ref="formOTP">
                          <div class="text-center">
                            Please Enter The Registered Email
                          </div>

                          <v-text-field
                            color="primary"
                            label="Email Address*"
                            placeholder="Enter your email"
                            variant="outlined"
                            :rules="[
                              (v) => !!v || 'Email is required',
                              (v) =>
                                /^\S+@\S+\.\S+$/.test(v) ||
                                'Invalid email format',
                            ]"
                            class="my-4 fiel"
                            required
                            v-model="OTPEmail"
                          >
                            <template v-slot:prepend-inner>
                              <div align="center">
                                <v-icon color="primary">mdi-email</v-icon>
                              </div>
                            </template>
                          </v-text-field>

                          <div class="FontSize text-center">
                            *Please enter the e-mail used for login/registration
                          </div>
                        </v-form>
                      </v-card-text>
                      <v-card-actions>
                        <v-btn
                          text
                          color="primary fontVariant2"
                          @click="step = 1"
                          >Back To Sign In</v-btn
                        >
                        <v-spacer></v-spacer>
                        <v-btn tile color="secondary" @click="ValidateOTP()"
                          >Next</v-btn
                        >
                      </v-card-actions>
                    </v-window-item>
                    <v-window-item :value="4">
                      <v-card-text>
                        <v-form ref="formConfirmOTP">
                          <div class="text-center">
                            Enter the Activation Code
                          </div>

                          <v-text-field
                            color="primary"
                            label="Verification code*"
                            placeholder="Verification code*"
                            variant="outlined"
                            :rules="[(v) => !!v || 'Code is required']"
                            class="my-4 fiel"
                            required
                            v-model="ConfirmOTP"
                          >
                          </v-text-field>

                          <v-text-field
                            class="fiel"
                            variant="outlined"
                            label="Enter New Password *"
                            color="primary"
                            v-model="ConfirmNewPassword"
                            :rules="[(v) => !!v || 'Password is required']"
                            :type="isPwdConfirmCode ? 'text' : 'password'"
                            @click:append-inner="
                              isPwdConfirmCode = !isPwdConfirmCode
                            "
                            required
                            :append-inner-icon="
                              isPwdConfirmCode ? 'mdi-eye' : 'mdi-eye-off'
                            "
                            prepend-inner-icon="mdi-lock"
                          >
                          </v-text-field>
                          <v-text-field
                            variant="outlined"
                            label="Re-enter New Password *"
                            color="primary"
                            v-model="ReenterNewPassword"
                            :rules="[(v) => !!v || 'Password is required']"
                            class="fiel"
                            :type="isPwdConfirmCode ? 'text' : 'password'"
                            @click:append-inner="
                              isPwdConfirmCode = !isPwdConfirmCode
                            "
                            required
                            :append-inner-icon="
                              isPwdConfirmCode ? 'mdi-eye' : 'mdi-eye-off'
                            "
                            prepend-inner-icon="mdi-lock"
                          >
                          </v-text-field>
                          <div class="FontSize text-center">
                            Enter the Activation Code sent to your registered
                            Email.
                          </div>
                        </v-form>
                      </v-card-text>
                      <v-card-actions>
                        <v-btn
                          variant="text"
                          color="primary"
                          size="small"
                          class="fontVariant2"
                          @click="step = 1"
                          >Back To Sign In</v-btn
                        >
                        <v-spacer></v-spacer>
                        <v-btn
                          class="fontVariant2"
                          variant="text"
                          color="secondary"
                          size="small"
                          @click="ValidateEnteredOTP()"
                          >Next</v-btn
                        >
                      </v-card-actions>
                    </v-window-item>
                  </v-window>
                </v-col>
              </v-row>
            </v-card>
          </v-col>
        </v-row>
      </v-container>
    </v-main>
  </v-app>
</template>

<script>
import {
  signIn,
  signOut,
  resetPassword,
  confirmResetPassword,
  confirmSignIn,
} from "aws-amplify/auth";
import Snackbar from "@/components/Extras/Snackbar.vue";
import Overlay from "@/components/Extras/Overlay.vue";

export default {
  components: {
    Snackbar,
    Overlay,
  },

  data() {
    return {
      Login: {
        EmailID: "",
        Password: "",
      },
      OTPEmail: "",
      ConfirmOTP: "",
      current_header: "",
      ConfirmNewPassword: "",
      ReenterNewPassword: "",

      Login: {
        EmailID: "",
        Password: "",
      },
      isPwd: false,
      loading: false,
      isPwdNew: false,
      rememberme: false,
      themeLoaded: false,
      isPwdConfirm: false,
      isPwdConfirmCode: false,
      domain: null,
      Password: {
        NewPassword: "",
        ConfirmPassword: "",
      },
      step: 1,
      height: 0,
      windowHeight: 0,
      SnackBarComponent: {},
      overlay: false,
      EmailID: "",
      otp: "",
      loading: false,
      user: "",
      otpLoading: false,
    };
  },

  watch: {
    rememberme(val) {
      if (val == true) {
        localStorage.setItem("currentuseremail", JSON.stringify(this.Login));
      } else if (val == false) {
        delete localStorage.currentuseremail;
      }
    },
  },
  async mounted() {
    this.windowHeight = window.innerHeight - 50;
    this.CheckRememberMe();
    // this.disableBrowserArrowIcons();
  },

  methods: {
    async ValidateSignUpForm() {
      let isValid = this.$refs.form.validate();
      try {
        const result = await isValid;
        if (result.valid) {
          await this.SignIn();
        } else {
          this.SnackBarComponent = {
            SnackbarVmodel: true,
            SnackbarColor: "error",
            Top: true,
            SnackbarText: "Fields marked with asterisks (*) are mandatory",
          };
        }
      } catch (error) {
        console.error("error inn ValidateSignUpForm", error);
        this.SnackBarComponent = {
          SnackbarVmodel: true,
          SnackbarColor: "error",
          Top: true,
          SnackbarText: error,
        };
      }
    },

    async SignIn() {
      try {
        this.loading = true;
        const { nextStep } = await signIn({
          username: this.Login.EmailID.toLowerCase().trim(),
          password: this.Login.Password.trim(),
        });

        //console.log("User signed in successfully", nextStep);
        if (
          nextStep.signInStep === "CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED"
        ) {
          this.step = 2;
          this.loading = false;
          this.$store.commit(
            "SET_USER_EMAIL_ID",
            this.Login.EmailID.toLowerCase()
          );
        } else {
          this.$store.commit(
            "SET_USER_EMAIL_ID",
            this.Login.EmailID.toLowerCase()
          );
          this.SnackBarComponent = {
            SnackbarVmodel: true,
            SnackbarColor: "green",
            Top: true,
            SnackbarText: "Login Successful",
          };
          this.ActivateMethod();
        }
      } catch (error) {
        // console.error("Error signing in user", error.message);
        this.loading = false;
        if (error.message === "There is already a signed in user.") {
          await this.logoutMethod(this.Login.EmailID.toLowerCase());
        } else {
          this.SnackBarComponent = {
            SnackbarVmodel: true,
            SnackbarColor: "error",
            Top: true,
            SnackbarText: error.message,
          };
        }
      }
    },

    async logoutMethod(Email) {
      try {
        const user = await signOut({
          username: Email,
        });
        // ////console.log("User signed in successfully", user);
        // this.SnackBarComponent = {
        //   SnackbarVmodel: true,
        //   SnackbarColor: "green",
        //   Top: true,
        //   SnackbarText: "Logout success",
        // };
        this.ValidateSignUpForm();
        return user;
      } catch (error) {
        console.error("Error signing in user", error);
        this.SnackBarComponent = {
          SnackbarVmodel: true,
          SnackbarColor: "error",
          Top: true,
          SnackbarText: error.message,
        };
        throw error;
      }
    },

    ActivateMethod() {
      this.otpLoading = true;
      this.loading = true;
      setTimeout(() => {
        this.$router.push("/LandingPage");
        this.otpLoading = false;
        this.loading = false;
      }, 500);
    },

    CheckRememberMe() {
      if (localStorage.getItem("currentuseremail") != null) {
        this.Login = JSON.parse(localStorage.getItem("currentuseremail"));
        this.rememberme = true;
      }
    },

    disableBrowserArrowIcons() {
      //console.log("Domain", window.location.hostname);
      if (window.location.hostname === "localhost") {
        // Push a state to history
        history.pushState(null, null, window.location.href);

        // Add an event listener for the popstate event
        window.addEventListener("popstate", function () {
          // Push the state again to prevent navigation
          history.pushState(null, null, window.location.href);
        });

        //console.log("Navigation buttons disabled on localhost:8081");
      }
    },

    async ConfirmOTPMethod() {
      try {
        await confirmResetPassword({
          username: this.OTPEmail,
          confirmationCode: this.ConfirmOTP,
          newPassword: this.ConfirmNewPassword,
        }).then(() => {
          this.$refs.formConfirmOTP.reset();
          this.SnackBarComponent = {
            SnackbarVmodel: true,
            SnackbarColor: "green",
            Top: true,
            SnackbarText: "Password Successfully Changed ",
          };
          this.step = 1;
        });
      } catch (err) {
        // ////console.log("error in ConfirmOTPMethod", err);
        this.SnackBarComponent = {
          SnackbarVmodel: true,
          SnackbarColor: "error",
          Top: true,
          SnackbarText: err.message,
        };
      }
    },
    async ValidateEnteredOTP() {
      let isValid = this.$refs.formConfirmOTP.validate();
      try {
        const result = await isValid;
        // ////console.log(result.valid);
        if (result.valid) {
          if (this.ReenterNewPassword == this.ConfirmNewPassword) {
            await this.ConfirmOTPMethod();
          } else {
            this.SnackBarComponent = {
              SnackbarVmodel: true,
              SnackbarColor: "error",
              Top: true,
              SnackbarText: "Password Does not match",
            };
          }
        } else {
          this.SnackBarComponent = {
            SnackbarVmodel: true,
            SnackbarColor: "error",
            Top: true,
            SnackbarText: "Please Enter The Code Sent To Registered Email",
          };
        }
      } catch (error) {
        console.error("error in ValidateEnteredOTP", error);
      }
    },

    async ValidateOTP() {
      let isValid = this.$refs.formOTP.validate();
      try {
        const result = await isValid;
        // ////console.log(result.valid);
        if (result.valid) {
          await this.SendOTPEmail();
        } else {
          this.SnackBarComponent = {
            SnackbarVmodel: true,
            SnackbarColor: "error",
            Top: true,
            SnackbarText: "Please Enter Registered Email",
          };
        }
      } catch (error) {
        console.error(error); // Logs any error if the promise gets rejected
      }
    },
    async SendOTPEmail() {
      try {
        const output = await resetPassword({ username: this.OTPEmail });
        // ////console.log("output", output);
        this.handleResetPasswordNextSteps(output);
      } catch (err) {
        // ////console.log("err in SendOTPEmail", err);
        this.SnackBarComponent = {
          SnackbarVmodel: true,
          SnackbarColor: "error",
          Top: true,
          SnackbarText: err.message,
        };
      }
    },
    handleResetPasswordNextSteps(output) {
      const { nextStep } = output;
      switch (nextStep.resetPasswordStep) {
        case "CONFIRM_RESET_PASSWORD_WITH_CODE":
          const codeDeliveryDetails = nextStep.codeDeliveryDetails;
          // ////console.log(
          //   `Confirmation code was sent to ${codeDeliveryDetails.deliveryMedium}`
          // );

          this.SnackBarComponent = {
            SnackbarVmodel: true,
            SnackbarColor: "green",
            Top: true,
            SnackbarText: "OTP Sent To Registered Email",
          };
          this.step = 4;

          // Collect the confirmation code from the user and pass to confirmResetPassword.
          break;
        case "DONE":
          // ////console.log("Successfully reset password.");
          break;
      }
    },

    async ConfirmPassword() {
      try {
        this.loading = true;
        // to send the answer of the custom challenge
        const result = await confirmSignIn({
          challengeResponse: this.Password.ConfirmPassword,
        });
        if (result.nextStep.signInStep === "DONE") {
          this.SnackBarComponent = {
            SnackbarVmodel: true,
            SnackbarColor: "green",
            Top: true,
            SnackbarText: "Login Successful",
          };
          this.$refs.formCP.reset();
          this.ActivateMethod();
        }
        this.loading = false;
        // ////console.log("result of ConfirmPassword,", result);
      } catch (err) {
        // ////console.log("err in ConfirmPassword", err);
        this.loading = false;
        this.SnackBarComponent = {
          SnackbarVmodel: true,
          SnackbarColor: "error",
          Top: true,
          SnackbarText: err.message,
        };
      }
    },
    async ValidateConfirmPasswordForm() {
      let isValid = this.$refs.formCP.validate();
      try {
        const result = await isValid;
        if (result.valid) {
          if (this.Password.NewPassword == this.Password.ConfirmPassword) {
            await this.ConfirmPassword();
          } else {
            this.$refs.form.reset();
            this.SnackBarComponent = {
              SnackbarVmodel: true,
              SnackbarColor: "error",
              Top: true,
              SnackbarText: "Password does not match",
            };
          }
        } else {
          this.SnackBarComponent = {
            SnackbarVmodel: true,
            SnackbarColor: "error",
            Top: true,
            SnackbarText: "Fields marked with asterisks (*) are mandatory",
          };
        }
        // ////console.log(result.valid); // Logs the valid property from the resolved promise
      } catch (error) {
        // console.error("error in ValidateConfirmPasswordForm", error); // Logs any error if the promise gets rejected
      }
    },
  },
};
</script>

<style scoped>
/* Custom styles for additional polish */

.whole-background {
  background-image: url("@/assets/backgroundImg.png");
  background-size: cover;
  background-position: center;
}

.card-background {
  background-image: url("@/assets/LoginPageCard.jpg");
  background-size: cover;
  background-position: center;
  height: 550px;
}

.md-and-up-only {
  display: none;
}

@media (min-width: 960px) {
  .md-and-up-only {
    display: block;
  }
}
</style>
