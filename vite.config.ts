/// <reference types="vitest/config" />
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages는 /<저장소>/ 아래에 올라가므로 배포 워크플로가 BASE_PATH를 줍니다(로컬 개발은 /)
  base: process.env.BASE_PATH ?? '/',
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
  ],
  test: {
    // 컴포넌트 시험은 브라우저 대신 jsdom에서 돌림
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    // Playwright E2E(e2e/)는 Vitest가 아니라 pnpm run e2e로 돌림
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
