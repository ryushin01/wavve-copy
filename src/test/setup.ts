// 모든 단위 시험 전에 실행: toBeInTheDocument 같은 DOM 매처를 더하고, 시험마다 그린 화면을 지움
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// jsdom에는 matchMedia가 없음: 배너의 동작 줄이기 구독이 쓰므로 "설정 없음"으로 대신함(시험에서 vi.stubGlobal로 덮어씀)
if (typeof window.matchMedia !== 'function') {
  window.matchMedia = vi.fn((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(() => false),
  }))
}

// jsdom은 scrollTo를 구현하지 않아 경고를 찍음: 상세 화면이 id가 바뀔 때 맨 위로 올리므로 빈 함수로 대신함
window.scrollTo = vi.fn()

afterEach(() => {
  cleanup()
})
