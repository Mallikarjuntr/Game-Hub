<template>
  <div>
    <Snackbar :SnackBarComponent="SnackBarComponent"></Snackbar>
    <Overlay :overlay="overlay"></Overlay>
    <LogoutWarningDialog
      :dialogLogoutWarning="dialogLogoutWarning"
      @clicked="dialogLogoutWarningEmit"
    >
    </LogoutWarningDialog>
    <v-card density="compact" elevation="0">
      <v-navigation-drawer
        :expand-on-hover="rail"
        :rail="rail"
        v-model="drawer"
        elevation="0"
        density="compact"
        :rail-width="65"
        width="220"
        class="navigation-drawer"
      >
        <v-list density="compact" elevation="0">
          <v-list-item>
            <div class="d-flex align-center">
              <v-avatar class="mt-1" size="45">
                <v-img src="@/assets/gameHubLogo.png"></v-img>
              </v-avatar>
              <v-list-item-title class="mx-2">
                <h1 class="mt-2 text-primary">GameHub</h1>
              </v-list-item-title>
            </div>
          </v-list-item>
        </v-list>

        <v-list dark density="compact">
          <v-list-group v-for="(item, index) in RouterList" :key="index">
            <template v-slot:activator="{ props }">
              <v-list-item
                class="mx-1 my-2 cursorPointer rounded-xl"
                v-bind="props"
                @click="routeMethod(item, index)"
              >
                <div class="d-flex align-center">
                  <v-icon
                    dark
                    size="small"
                    :color="item.isSelected ? 'primary' : ''"
                    >{{ item.MenuICon }}</v-icon
                  >
                  <v-list-item-title
                    :class="
                      item.isSelected
                        ? 'mx-1 fontVariant3 text-primary'
                        : 'mx-1 fontVariant3'
                    "
                  >
                    {{ item.MenuName }}
                  </v-list-item-title>
                </div>

                <template v-slot:append>
                  <div
                    align="center"
                    v-if="item.has_child_routes == true && !drawer"
                  >
                    <v-icon
                      :color="item.isSelected ? 'primary' : ''"
                      size="x-small"
                      >{{
                        item.has_child_routes == true ? "mdi-chevron-down" : ""
                      }}</v-icon
                    >
                  </div>
                </template>
              </v-list-item>
            </template>

            <v-list-item
              append-icon=""
              v-for="(sitem, i) in item.children"
              :key="i"
              class="cursorPointer"
            >
              <div
                class="d-flex align-center"
                @click="subRouteMethod(item, index, sitem, i)"
              >
                <v-icon
                  dark
                  size="x-small"
                  :color="sitem.isSelected ? 'black' : 'primary'"
                  >{{ sitem.MenuICon }}</v-icon
                >
                <v-list-item-title class="mx-1 fontVariant3">
                  {{ sitem.MenuName }}
                </v-list-item-title>
              </div>
            </v-list-item>
          </v-list-group>
        </v-list>
      </v-navigation-drawer>

      <v-app-bar
        app
        density="compact"
        clipped-left
        color="white"
        elevation="0"
        height="80"
      >
        <v-app-bar-title>
          <div class="d-flex align-center pa-0">
            <v-app-bar-nav-icon
              variant="text"
              @click.stop="rail = !rail"
              color="primary"
            ></v-app-bar-nav-icon>
            <!-- <div align="center" class="ma-2">
              <v-avatar class="mt-1" size="55">
                <v-img src="@/assets/gameHubLogo.png"></v-img>
              </v-avatar>
            </div> -->
          </div>
        </v-app-bar-title>
        <v-spacer></v-spacer>
        <!-- <span>mallikarjun@mobil80.com</span> -->
        <!-- <v-icon class="mx-2"> mdi-bell </v-icon> v-if="$store.getters.get_user_email_id" -->
        <v-card
          density="compact"
          elevation="0"
          class="d-flex align-center mb-1"
        >
          <v-avatar
            class="mt-1 pa-0"
            size="40"
            :gradient="`to top right, rgba(255, 255, 255, .1), rgba(14, 151, 210, .15)`"
          >
            <v-img src="@/assets/download.png"></v-img>
            <!-- <span class="fontVariant1">
                {{ $store.getters.get_user_email_id.charAt(0).toUpperCase() }}
              </span> -->
          </v-avatar>
          <div class="mx-2">
            <v-card-title
              class="my-0 mx-2 pa-0 fontVariant2"
              v-if="$store.getters.getCurrentUserDetails"
            >
              {{ $store.getters.getCurrentUserDetails.user_name }}
            </v-card-title>
            <v-card-subtitle class="my-0 mx-2 pa-0 fontVariant1">
              {{ $store.getters.get_user_email_id }}
            </v-card-subtitle>
          </div>
        </v-card>

        <v-icon
          class="ml-2 mr-12"
          @click="dialogLogoutWarning = true"
          color="primary"
        >
          mdi-logout-variant
        </v-icon>
      </v-app-bar>
      <v-main><router-view /></v-main>
    </v-card>
  </div>
</template>

<script>
import Snackbar from "@/components/Extras/Snackbar.vue";
import Overlay from "@/components/Extras/Overlay.vue";
import RouterList from "@/JsonFiles/RouterList.json";
import LogoutWarningDialog from "@/components/LandingPage/Dialogs/LogoutWarningDialog.vue";
import { getCurrentUserDetails } from "@/mixins/Extras/getCurrentUserDetails";
export default {
  components: {
    LogoutWarningDialog,

    Snackbar,
    Overlay,
  },
  mixins: [getCurrentUserDetails],
  data() {
    return {
      SnackBarComponent: {},
      overlay: false,
      getCurrentUserObject: {},
      dialogLogoutWarning: false,
      RouterList: [],
      isSelected: null, // Track which item is selected
      drawer: true,
      rail: false,
    };
  },
  async mounted() {
    this.RouterList = [];
    for (let i = 0; i < RouterList.length; i++) {
      this.RouterList.push({ ...RouterList[i] });
    }


    await this.getCurrentUserMethod();
    this.getCurrentUserObject = {};
    this.getCurrentUserObject = this.$store.getters.getCurrentUserDetails;
    if (this.getCurrentUserObject.user_type === "GAMER") {
      const allowedRoutes = ["/Devices", "/Games", "/Bookings", "/Filters"];
      this.RouterList = this.RouterList.filter((item) =>
        allowedRoutes.includes(item.MenuRoute)
      );
      this.$router.push("/Devices");
    }else{
            this.$router.push("/Dashboard");
    }
        this.routeToPrevious();
  },
  methods: {
    resetSelection() {
      this.RouterList.forEach((menuItem) => {
        menuItem.isSelected = false;
        if (menuItem.children && menuItem.has_child_routes) {
          menuItem.children.forEach((subItem) => {
            subItem.isSelected = false;
          });
        }
      });
    },
    subRouteMethod(item, itemIndex, subItem, subItemIndex) {
      this.resetSelection();

      this.RouterList[itemIndex].isSelected = true;
      if (item.children) {
        item.children[subItemIndex].isSelected = true;
      }

      this.$router.push(subItem.MenuRoute);
    },
    routeMethod(item, index) {
      this.resetSelection();
      this.RouterList[index].isSelected = true;
      if (item.MenuName !== "Settings") {
        this.$router.push(item.MenuRoute);
      }
    },
    dialogLogoutWarningEmit(toggle) {
      this.dialogLogoutWarning = false;
      if (toggle === 2) {
        this.$router.push("/");
      }
    },
    routeToPrevious() {
      this.RouterList.forEach((menuItem) => {
        // Reset isSelected for all menu items
        menuItem.isSelected = false;

        // Check if the current route matches the parent route
        if (menuItem.MenuRoute === this.$route.path) {
          menuItem.isSelected = true;
        }

        // Check if the current route matches any child route
        if (menuItem.has_child_routes && menuItem.children) {
          menuItem.children.forEach((child) => {
            child.isSelected = child.MenuRoute === this.$route.path;
            if (child.isSelected) {
              menuItem.isSelected = true; // Set the parent to selected
            }
          });
        }
      });
    },
    selectItem(itemName) {
      this.isSelected = itemName; // Set the selected item
    },
  },
};
</script>

<style scoped></style>
