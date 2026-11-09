import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { vitePrerenderPlugin } from 'vite-prerender-plugin'

export default defineConfig({
  base: '/takt/',
  plugins: [react(), vitePrerenderPlugin({ renderTarget: '#root' })],
  server: { port: 5173, strictPort: true },
  build: { chunkSizeWarningLimit: 900 },
})
