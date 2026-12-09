import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// base './' so the production build also works when opened from a zip or any sub-folder
export default defineConfig({ plugins: [react()], base: './' })
