
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { crx } from '@crxjs/vite-plugin'

const manifest = {
  manifest_version: 3,
  name: 'AgentShield',
  version: '0.1.0',
  description: 'Your personal AI privacy companion.',
  permissions: ['storage'],
  action: {
    default_popup: 'index.html'
  }
}

export default defineConfig({
  plugins: [
    react(),
    crx({ manifest })
  ]
})
