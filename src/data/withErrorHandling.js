// [Decorator] Repository 객체를 감싸 모든 메서드에 "오류 메시지 변환" 기능을 덧붙인다.
// 원래 Repository 코드는 수정하지 않고 같은 인터페이스를 유지한다.
const MESSAGES = {
  'permission-denied': '권한이 없습니다. 본인이 등록한 데이터만 변경할 수 있습니다.',
  unavailable: '네트워크 연결을 확인하세요.',
  'not-found': '데이터를 찾을 수 없습니다.',
}

export function toFriendlyError(err) {
  const code = String(err?.code ?? '').replace('firestore/', '')
  const e = new Error(MESSAGES[code] ?? err?.message ?? '알 수 없는 오류가 발생했습니다.')
  e.code = code
  e.cause = err
  return e
}

export function withErrorHandling(repository) {
  return new Proxy(repository, {
    get(target, prop) {
      const value = target[prop]
      if (typeof value !== 'function') return value
      return async (...args) => {
        try {
          return await value.apply(target, args)
        } catch (err) {
          throw toFriendlyError(err)
        }
      }
    },
  })
}
