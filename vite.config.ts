// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: {
    dedupe: ['react', 'react-dom'], // 🔥 같이 넣어주면 더 안전
  },
  server: {
    port: 5555,   // ← 원하는 포트
    host: true    // (선택) 외부 접속 허용
  }
})