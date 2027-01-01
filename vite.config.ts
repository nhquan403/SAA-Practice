import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // Relative, so the build works under GitHub Pages' /<repo>/ path as well as at
  // a domain root.
  base: './',
  server: { port: 5173, strictPort: true },
})
