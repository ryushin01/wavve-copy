// 모든 단위 시험 전에 실행: toBeInTheDocument 같은 DOM 매처를 더하고, 시험마다 그린 화면을 지움
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(() => {
  cleanup()
})
