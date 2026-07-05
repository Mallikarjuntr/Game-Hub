import { createApp } from "vue";
import App from "./App.vue";
import vuetify from "./plugins/vuetify";
import { loadFonts } from "./plugins/webfontloader";
import router from "./router";
import { Amplify } from "aws-amplify";
import store from "./store";
loadFonts();

async function initApp() {
  
  Amplify.configure({
    Auth: {
      Cognito: {
        userPoolId: process.env.VUE_APP_AWS_COGNITO_USER_POOL_ID,
        userPoolClientId: process.env.VUE_APP_AWS_USER_POOL_WEB_CLIENT_ID,
        // signUpVerificationMethod: "code",
        loginWith: {
          email: true,
        },
      },
    },

    API: {
      GraphQL: {
        endpoint: process.env.VUE_APP_AWS_APPSYNC_GRAPHQL_ENDPOINT,
        region: process.env.VUE_APP_AWS_PROJECT_REGION,
        defaultAuthMode: process.env.VUE_APP_AWS_AUTHENTICATION_TYPE,
      },
    },
  });
  // //console.log("Amplify configuration:", Amplify.configure());
}
initApp().then(() => {
  createApp(App).use(router).use(store).use(vuetify).mount("#app");
});
