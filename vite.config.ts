import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { accessEndpoint, choicesEndpoint, endpoint } from "./playground/server/contract.js";
import { projectWorkRoute } from "./playground/server/route.js";

export default defineConfig({
  root: fileURLToPath(new URL("./playground", import.meta.url)),
  plugins: [react(), tailwindcss(), {
    name: "project-work-recipe",
    configureServer({ middlewares }) {
      middlewares.use((req, res, next) => {
        const path = req.url?.split("?", 1)[0];
        if (path !== endpoint && path !== choicesEndpoint && path !== accessEndpoint) return next();
        void projectWorkRoute(path, req, res).catch(next);
      });
    },
  }],
  resolve: { tsconfigPaths: true },
});
