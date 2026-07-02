import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Netlify serves this site from its own domain root; GitHub Pages
// serves it from a /aish-portfolio/ subpath since this isn't the
// special <username>.github.io repo. Netlify's build environment sets
// NETLIFY=true automatically, so the base path can pick itself per
// target without needing two separate config files.
export default defineConfig({
  plugins: [react()],
  base: process.env.NETLIFY ? '/' : '/aish-portfolio/',
})
