import { z } from 'zod'

// 장르 열거값: 화면 문구도 이 한국어를 그대로 씀
export const GENRES = [
  '액션',
  '드라마',
  '코미디',
  '스릴러',
  'SF',
  '로맨스',
  '애니메이션',
] as const

// 관람 등급 값과 화면 문구(뒤 스토리에서 씀)
export const RATING_LABELS = {
  all: '전체 관람가',
  '12': '12세 이상 관람가',
  '15': '15세 이상 관람가',
  '19': '청소년 관람불가',
} as const

const RATINGS = ['all', '12', '15', '19'] as const

// 저장소 안 파일 주소: mock/로 시작하고 정해진 확장자로 끝나야 함(앞에 BASE_URL을 붙여 씀)
const mockPath = (extension: string) =>
  z.string().startsWith('mock/').endsWith(extension)

export const movieSchema = z.object({
  // 주소에 그대로 쓰므로 영문 소문자·숫자·하이픈만 허용
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().min(1),
  synopsis: z.string().min(10),
  genres: z.array(z.enum(GENRES)).min(1),
  year: z.int().min(1950).max(2026),
  rating: z.enum(RATINGS),
  runtime: z.int().min(1),
  posterUrl: mockPath('.svg'),
  bannerUrl: mockPath('.svg'),
  videoUrl: mockPath('.mp4'),
  featured: z.boolean(),
})

// 목록 전체: id가 겹치면 상세 주소가 엇갈리므로 거부
export const moviesSchema = z
  .array(movieSchema)
  .refine((movies) => new Set(movies.map((m) => m.id)).size === movies.length, {
    error: '영화 id가 겹칩니다.',
  })

export type Movie = z.infer<typeof movieSchema>
export type Genre = (typeof GENRES)[number]
