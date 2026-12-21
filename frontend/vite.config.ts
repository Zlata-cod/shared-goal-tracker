import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: process.env.GITHUB_ACTIONS ? '/shared-goal-tracker/' : '/',
  test: { environment: 'jsdom', setupFiles: './src/test-setup.ts' }
});