import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000
  },
  define: {
    global: 'globalThis',
    process: '{}',
  },
  optimizeDeps: {
    include: ['sockjs-client', '@stomp/stompjs']
  },
  resolve: {
    alias: {
      // Ensure consistent module resolution
      '@': '/src'
    }
  },
  build: {
    // Ensure proper chunking for better performance
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          router: ['react-router-dom'],
          i18n: ['react-i18next', 'i18next']
        }
      }
    }
  }
})
