// [Chain of Responsibility] 검사기를 사슬로 연결해 앞에서부터 차례로 검사하고,
// 처음 실패한 검사기의 메시지를 반환한다. 검사 항목 추가 = 사슬에 고리 하나 추가.
import { GENRES, PLATFORMS, MIN_YEAR, MAX_YEAR, TITLE_MAX, COMMENT_MAX } from './constants.js'

export class Validator {
  #next = null
  setNext(validator) {
    this.#next = validator
    return validator // a.setNext(b).setNext(c) 형태로 연결
  }
  validate(input) {
    const error = this.check(input)
    if (error) return error
    return this.#next ? this.#next.validate(input) : null
  }
  check() { return null } // 하위 클래스가 구현
}

class FnValidator extends Validator {
  constructor(fn) { super(); this.fn = fn }
  check(input) { return this.fn(input) }
}

function chain(...fns) {
  const head = new FnValidator(fns[0])
  fns.slice(1).reduce((prev, fn) => prev.setNext(new FnValidator(fn)), head)
  return head
}

export const gameValidator = chain(
  (g) => (!g.title || !g.title.trim() ? '게임 제목을 입력하세요.' : null),
  (g) => (g.title.trim().length > TITLE_MAX ? `제목은 ${TITLE_MAX}자 이하여야 합니다.` : null),
  (g) => (!GENRES.includes(g.genre) ? '장르를 선택하세요.' : null),
  (g) => (!Array.isArray(g.platforms) || g.platforms.length === 0 ? '플랫폼을 1개 이상 선택하세요.' : null),
  (g) => (g.platforms.some((p) => !PLATFORMS.includes(p)) ? '지원하지 않는 플랫폼입니다.' : null),
  (g) => {
    const y = Number(g.releaseYear)
    return !Number.isInteger(y) || y < MIN_YEAR || y > MAX_YEAR
      ? `출시연도는 ${MIN_YEAR}~${MAX_YEAR} 사이 정수여야 합니다.` : null
  },
)

export const reviewValidator = chain(
  (r) => {
    const n = Number(r.rating)
    return !Number.isInteger(n) || n < 1 || n > 5 ? '평점은 1~5 사이 정수여야 합니다.' : null
  },
  (r) => (!r.comment || !r.comment.trim() ? '한줄평을 입력하세요.' : null),
  (r) => (r.comment.trim().length > COMMENT_MAX ? `한줄평은 ${COMMENT_MAX}자 이하여야 합니다.` : null),
)
