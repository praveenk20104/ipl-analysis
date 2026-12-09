import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
  build: {
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('echarts-gl') || id.includes('claygl')) return 'gl'
          if (id.includes('node_modules/echarts') || id.includes('zrender')) return 'echarts'
          if (id.includes('three') || id.includes('@react-three')) return 'three'
        },
      },
    },
  },
})
