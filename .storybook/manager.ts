import { addons } from "storybook/manager-api";
import { create } from "storybook/theming";

addons.setConfig({
  showOnboarding: false,
  panelPosition: "bottom",
  selectedPanel: "storybook/controls/panel",
  theme: create({
    base: "light",
    brandTitle: "Tableweave",
    brandUrl: "?path=/story/playground--workspace",
    colorPrimary: "#1746bb",
    colorSecondary: "#1746bb",
    appBg: "#f7f9fc",
    appContentBg: "#ffffff",
    appBorderColor: "#dce4ef",
  }),
});
