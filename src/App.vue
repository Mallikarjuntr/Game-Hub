<template>
  <v-app>
    <router-view />
  </v-app>
</template>
<style>
/* src/styles.css or App.vue */
* {
  font-family: "Poppins", sans-serif !important;
}
#app {
  font-family: "Poppins", sans-serif !important;
}
.thin_scrollbar {
  scrollbar-width: thin !important; /* Firefox */
  scrollbar-color: lightgray !important;
}

.v-navigation-drawer__content {
  scrollbar-width: thin !important; /* Firefox */
  scrollbar-color: lightgray !important;
}

.cursorPointer {
  cursor: pointer !important;
}
.fontVariant0 {
  font-size: 10px !important;
  font-family: "Poppins", sans-serif !important;
}
.fontVariant1 {
  font-size: 12px !important;
  font-family: "Poppins", sans-serif !important;
}

.fontVariant2 {
  font-size: 14px !important;
  font-family: "Poppins", sans-serif !important;
}

.fontVariant3 {
  font-size: 16px !important;
  font-family: "Poppins", sans-serif !important;
}

.fontVariant4 {
  font-size: 18px !important;
  font-family: "Poppins", sans-serif !important;
}
.fontVariant5 {
  font-size: 20px !important;
  font-family: "Poppins", sans-serif !important;
}

.greyTextNavTitle {
  color: #eef2f6 !important;
}

.field_height .v-field {
  min-height: 12px !important;
  max-height: 33px !important;
  display: flex !important;
  align-items: center !important;
}

.field_label_size.v-input .v-label {
  font-size: 10px !important;
  opacity: 1 !important;
  font-family: "Poppins", sans-serif !important;
}

.field_font .v-field__input {
  font-size: 12px !important;
  font-family: "Poppins", sans-serif !important;
}

.radio_buttons_label.v-input .v-label {
  font-size: 12px !important;
  opacity: 1 !important;
  font-family: "Poppins", sans-serif !important;
}

.radio_buttons_field_font .v-field__input {
  font-size: 12px !important;
  font-family: "Poppins", sans-serif !important;
}

.hover_SelectedItem:hover {
  background-color: #96bfe9;
}
.v-selection-control .v-label {
  font-size: 14px !important;
  font-family: "Poppins", sans-serif !important;
}
.v-navigation-drawer {
  border-right: none !important;
}
.v-messages__message {
  font-size: 10px !important;
  font-family: "Poppins", sans-serif !important;
  padding: 0px !important;
}
.disabledCursor {
  color: red !important;
  cursor: not-allowed !important;

}

.disabledCursor_noClick {
  pointer-events: none !important;
}
</style>
