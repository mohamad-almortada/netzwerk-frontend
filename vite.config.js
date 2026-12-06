import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Port 3000 und Ausgabeordner "build" entsprechen dem früheren
// Create-React-App-Setup (Keycloak-Redirect-URIs, Deploy-Skripte).
export default defineConfig({
  plugins: [react()],
  server: { port: 3000 },
  build: {
    outDir: 'build',
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'mui', test: /node_modules[\\/](@mui|@emotion)[\\/]/ },
            { name: 'map', test: /node_modules[\\/](leaflet|react-leaflet|@react-leaflet)[\\/]/ },
            { name: 'vendor', test: /node_modules[\\/]/ },
          ],
        },
      },
    },
  },
});
