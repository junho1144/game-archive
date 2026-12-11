import { describe, it, expect } from 'vitest'
import { gameValidator, reviewValidator } from '../src/domain/validators.js'
import { GameFactory } from '../src/domain/GameFactory.js'
import { toTitleKey } from '../src/domain/titleKey.js'
import { calcStats, groupStatsByGame } from '../src/domain/reviewStats.js'
import { getSortStrategy } from '../src/domain/sortStrategies.js'
import { withErrorHandling } from '../src/data/withErrorHandling.js'

const valid = { title: 'Hollow Knight', genre: '액션', platforms: ['PC'], releaseYear: 2017 }

describe('게임 입력 검증 (Chain of Responsibility)', () => {
  it('올바른 입력은 통과', () => expect(gameValidator.validate(valid)).toBeNull())
  it('빈 제목 거절', () => expect(gameValidator.validate({ ...valid, title: '  ' })).toMatch('제목'))
  it('플랫폼 0개 거절', () => expect(gameValidator.validate({ ...valid, platforms: [] })).toMatch('플랫폼'))
  it('범위 밖 연도 거절', () => expect(gameValidator.validate({ ...valid, releaseYear: 1900 })).toMatch('출시연도'))
  it('여러 오류가 있으면 사슬 앞쪽 오류를 먼저 반환', () =>
    expect(gameValidator.validate({ ...valid, title: '', releaseYear: 1 })).toMatch('제목'))
})

describe('리뷰 검증', () => {
  it('평점 1~5 정수만 허용', () => {
    expect(reviewValidator.validate({ rating: 0, comment: 'a' })).toMatch('평점')
    expect(reviewValidator.validate({ rating: 3.5, comment: 'a' })).toMatch('평점')
    expect(reviewValidator.validate({ rating: 5, comment: '좋아요' })).toBeNull()
  })
  it('100자 초과 한줄평 거절', () =>
    expect(reviewValidator.validate({ rating: 5, comment: 'a'.repeat(101) })).toMatch('100자'))
})

describe('GameFactory / 제목 중복 키', () => {
  it('대소문자·공백을 무시한 titleKey 생성', () => {
    expect(toTitleKey('Hollow  Knight')).toBe(toTitleKey('hollowknight'))
  })
  it('입력 정규화', () => {
    const g = GameFactory.create({ ...valid, title: ' Celeste ', platforms: ['PC', 'PC'], releaseYear: '2018' }, 'u1')
    expect(g).toMatchObject({ ownerId: 'u1', title: 'Celeste', titleKey: 'celeste', platforms: ['PC'], releaseYear: 2018, hidden: false })
  })
  it('수정 데이터에는 제목이 포함되지 않음', () => {
    expect(GameFactory.createUpdate(valid)).not.toHaveProperty('title')
  })
})

describe('평균 평점 계산', () => {
  it('리뷰가 없으면 0', () => expect(calcStats([])).toEqual({ average: 0, count: 0 }))
  it('소수 첫째 자리 반올림', () => expect(calcStats([{ rating: 5 }, { rating: 4 }, { rating: 4 }])).toEqual({ average: 4.3, count: 3 }))
  it('게임별로 묶어 계산', () => {
    const s = groupStatsByGame([{ gameId: 'a', rating: 5 }, { gameId: 'a', rating: 3 }, { gameId: 'b', rating: 1 }])
    expect(s).toEqual({ a: { average: 4, count: 2 }, b: { average: 1, count: 1 } })
  })
})

describe('정렬 전략 (Strategy)', () => {
  const games = [
    { title: '나', releaseYear: 2010, stats: { average: 3, count: 1 }, createdAt: new Date(1) },
    { title: '가', releaseYear: 2020, stats: { average: 5, count: 1 }, createdAt: new Date(2) },
  ]
  it('평점순', () => expect(getSortStrategy('rating').sort(games)[0].title).toBe('가'))
  it('제목순', () => expect(getSortStrategy('title').sort(games)[0].title).toBe('가'))
  it('알 수 없는 키는 최신순으로 대체', () => expect(getSortStrategy('x').label).toBe('최신 등록순'))
})

describe('오류 변환 (Decorator)', () => {
  it('permission-denied를 한국어 안내로 변환', async () => {
    const repo = withErrorHandling({ async save() { throw Object.assign(new Error('x'), { code: 'permission-denied' }) } })
    await expect(repo.save()).rejects.toThrow('권한이 없습니다')
  })
})
