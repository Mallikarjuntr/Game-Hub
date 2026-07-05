import { createRouter, createWebHistory } from "vue-router";
import LoginPage from "@/views/MainHomePages/LoginPage.vue";

const routes = [
  {
    path: "/",
    name: "LoginPage",
    component: LoginPage,
  },
  {
    path: "/LandingPage",
    name: "LandingPage",

    component: () =>
      import(
        /* webpackChunkName: "LandingPage" */ "../views/MainHomePages/LandingPage.vue"
      ),
    children: [
      {
        path: "/Dashboard",
        name: "Dashboard",
        component: () =>
          import(
            /* webpackChunkName: "Dashboard" */ "../views/ChildHomePages/Dashboard.vue"
          ),
      },
      {
        path: "/UserManagement",
        name: "UserManagement",
        component: () =>
          import(
            /* webpackChunkName: "UserManagement" */ "../views/ChildHomePages/UserManagement.vue"
          ),
      },
      {
        path: "/Gamers",
        name: "Gamers",
        component: () =>
          import(
            /* webpackChunkName: "Gamers" */ "../views/ChildHomePages/Gamers.vue"
          ),
      },
      {
        path: "/Centers",
        name: "Centers",
        component: () =>
          import(
            /* webpackChunkName: "Centers" */ "../views/ChildHomePages/Centers.vue"
          ),
      },
      {
        path: "/Locations",
        name: "Locations",
        component: () =>
          import(
            /* webpackChunkName: "Locations" */ "../views/ChildHomePages/Locations.vue"
          ),
      },
      {
        path: "/Devices",
        name: "Devices",
        component: () =>
          import(
            /* webpackChunkName: "Devices" */ "../views/ChildHomePages/Devices.vue"
          ),
      },
      {
        path: "/Games",
        name: "Games",
        component: () =>
          import(
            /* webpackChunkName: "Games" */ "../views/ChildHomePages/Games.vue"
          ),
      },
      {
        path: "/Bookings",
        name: "Bookings",
        component: () =>
          import(
            /* webpackChunkName: "Bookings" */ "../views/ChildHomePages/Bookings.vue"
          ),
      },
      {
        path: "/Filters",
        name: "Filters",
        component: () =>
          import(
            /* webpackChunkName: "Bookings" */ "../views/ChildHomePages/Filters.vue"
          ),
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes,
});

export default router;
