import type { Preview } from "@storybook/react-vite";
import "../stories/styles.css";

const preview: Preview = {
  parameters: {
    layout: "fullscreen",
    viewport: {
      options: {
        phone: { name: "Phone · 390px", styles: { width: "390px", height: "844px" } },
        tablet: { name: "Tablet · 768px", styles: { width: "768px", height: "1024px" } },
        desktop: { name: "Desktop · 1440px", styles: { width: "1440px", height: "900px" } },
      },
    },
  },
};

export default preview;
