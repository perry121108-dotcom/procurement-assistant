import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Desktop-only procurement assistant. See design_handoff README for intent.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5180,
    proxy: { '/api': 'http://localhost:5181' },
  },
});
