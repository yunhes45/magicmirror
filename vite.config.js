import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // 경향신문 RSS는 브라우저 CORS를 허용하지 않아 개발 서버가 대신 받아옴
      '/rss': {
        target: 'https://www.khan.co.kr',
        changeOrigin: true,
      },
    },
  },
})
