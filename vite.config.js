import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  base: './', // JCloud 어느 경로에 올려도 동작하도록 상대 경로 사용
  test: { environment: 'node', include: ['tests/**/*.test.js'] },
})
