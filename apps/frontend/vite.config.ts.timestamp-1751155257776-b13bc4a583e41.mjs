// vite.config.ts
import { defineConfig } from "file:///mnt/c/projetos/orto1-clean/apps/frontend/node_modules/vite/dist/node/index.js";
import react from "file:///mnt/c/projetos/orto1-clean/apps/frontend/node_modules/@vitejs/plugin-react/dist/index.mjs";
var vite_config_default = defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: parseInt(process.env.PORT || "5173"),
    strictPort: false,
    allowedHosts: [
      "localhost",
      "127.0.0.1",
      "https://7ab9-2804-1b3-3080-51cb-655a-e174-bf4c-6cdf.ngrok-free.app",
      ".ngrok-free.app",
      ".ngrok.io",
      "all"
    ],
    hmr: {
      host: "0.0.0.0",
      port: parseInt(process.env.HMR_PORT || "24678")
    }
  },
  preview: {
    host: "0.0.0.0",
    port: parseInt(process.env.PORT || "5173"),
    strictPort: false
  }
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCIvbW50L2MvcHJvamV0b3Mvb3J0bzEtY2xlYW4vYXBwcy9mcm9udGVuZFwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiL21udC9jL3Byb2pldG9zL29ydG8xLWNsZWFuL2FwcHMvZnJvbnRlbmQvdml0ZS5jb25maWcudHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL21udC9jL3Byb2pldG9zL29ydG8xLWNsZWFuL2FwcHMvZnJvbnRlbmQvdml0ZS5jb25maWcudHNcIjtpbXBvcnQgeyBkZWZpbmVDb25maWcgfSBmcm9tICd2aXRlJ1xuaW1wb3J0IHJlYWN0IGZyb20gJ0B2aXRlanMvcGx1Z2luLXJlYWN0J1xuXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoe1xuICBwbHVnaW5zOiBbcmVhY3QoKV0sXG4gIHNlcnZlcjoge1xuICAgIGhvc3Q6ICcwLjAuMC4wJyxcbiAgICBwb3J0OiBwYXJzZUludChwcm9jZXNzLmVudi5QT1JUIHx8ICc1MTczJyksXG4gICAgc3RyaWN0UG9ydDogZmFsc2UsXG4gICAgYWxsb3dlZEhvc3RzOiBbXG4gICAgICAnbG9jYWxob3N0JyxcbiAgICAgICcxMjcuMC4wLjEnLFxuICAgICAgJ2h0dHBzOi8vN2FiOS0yODA0LTFiMy0zMDgwLTUxY2ItNjU1YS1lMTc0LWJmNGMtNmNkZi5uZ3Jvay1mcmVlLmFwcCcsXG4gICAgICAnLm5ncm9rLWZyZWUuYXBwJyxcbiAgICAgICcubmdyb2suaW8nLFxuICAgICAgJ2FsbCdcbiAgICBdLFxuICAgIGhtcjoge1xuICAgICAgaG9zdDogJzAuMC4wLjAnLFxuICAgICAgcG9ydDogcGFyc2VJbnQocHJvY2Vzcy5lbnYuSE1SX1BPUlQgfHwgJzI0Njc4JylcbiAgICB9XG4gIH0sXG4gIHByZXZpZXc6IHtcbiAgICBob3N0OiAnMC4wLjAuMCcsXG4gICAgcG9ydDogcGFyc2VJbnQocHJvY2Vzcy5lbnYuUE9SVCB8fCAnNTE3MycpLFxuICAgIHN0cmljdFBvcnQ6IGZhbHNlXG4gIH1cbn0pIl0sCiAgIm1hcHBpbmdzIjogIjtBQUE2UyxTQUFTLG9CQUFvQjtBQUMxVSxPQUFPLFdBQVc7QUFFbEIsSUFBTyxzQkFBUSxhQUFhO0FBQUEsRUFDMUIsU0FBUyxDQUFDLE1BQU0sQ0FBQztBQUFBLEVBQ2pCLFFBQVE7QUFBQSxJQUNOLE1BQU07QUFBQSxJQUNOLE1BQU0sU0FBUyxRQUFRLElBQUksUUFBUSxNQUFNO0FBQUEsSUFDekMsWUFBWTtBQUFBLElBQ1osY0FBYztBQUFBLE1BQ1o7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLElBQ0Y7QUFBQSxJQUNBLEtBQUs7QUFBQSxNQUNILE1BQU07QUFBQSxNQUNOLE1BQU0sU0FBUyxRQUFRLElBQUksWUFBWSxPQUFPO0FBQUEsSUFDaEQ7QUFBQSxFQUNGO0FBQUEsRUFDQSxTQUFTO0FBQUEsSUFDUCxNQUFNO0FBQUEsSUFDTixNQUFNLFNBQVMsUUFBUSxJQUFJLFFBQVEsTUFBTTtBQUFBLElBQ3pDLFlBQVk7QUFBQSxFQUNkO0FBQ0YsQ0FBQzsiLAogICJuYW1lcyI6IFtdCn0K
