import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  root: 'client',
  plugins: [react()],
  server: {
    host: true, // 폰에서 http://<내 IP>:5173 으로 바로 확인
    proxy: { '/api': 'http://localhost:8081' },
  },
  build: { outDir: 'dist', emptyOutDir: true },
});
