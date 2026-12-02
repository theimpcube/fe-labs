import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base: "./" — щоб зібраний проєкт працював і на GitHub Pages у підкаталозі
export default defineConfig({
  plugins: [react()],
  base: "./",
});
