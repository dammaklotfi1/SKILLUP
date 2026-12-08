import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Configuration Vite : le plugin React active le JSX et le Hot Module Replacement
export default defineConfig({
  plugins: [react()],
});
