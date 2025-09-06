import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3001, // Change this port for each website: 3001, 3002, 3003
    open: true // Automatically open browser
  }
})