import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const apiProxy = {
  '/api': {
    target: process.env.VITE_GATEWAY_TARGET || 'http://127.0.0.1:8000',
    changeOrigin: true,
    rewrite: path => path.replace(/^\/api/, '')
  }
}

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 7070,
    proxy: apiProxy
  },
  preview: {
    port: 7070,
    proxy: apiProxy
  }
})
