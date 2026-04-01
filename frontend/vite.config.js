import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // This proxy configures the Vite dev server to forward any
    // requests starting with '/api' to your backend server.
    proxy: {
      '/api': {
        target: 'http://localhost:8080', // Your backend server URL
        changeOrigin: true, // Needed for virtual hosted sites
        secure: false,      // Set to false if your backend is not using HTTPS
      },
    },
  },
})
