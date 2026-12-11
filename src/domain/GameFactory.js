// [Factory] 화면 입력값을 정규화해 저장 가능한 게임 데이터로 만든다.
// 생성 규칙(공백 제거, titleKey, 숫자 변환, 기본값)을 한곳에 모은다.
import { toTitleKey } from './titleKey.js'

export const GameFactory = {
  create(input, ownerId) {
    const title = input.title.trim()
    return {
      ownerId,
      title,
      titleKey: toTitleKey(title),
      genre: input.genre,
      platforms: [...new Set(input.platforms)],
      releaseYear: Number(input.releaseYear),
      hidden: false,
    }
  },
  // 수정 시에는 수정 가능한 필드만 만든다 (제목 변경 불가 규칙)
  createUpdate(input) {
    return {
      genre: input.genre,
      platforms: [...new Set(input.platforms)],
      releaseYear: Number(input.releaseYear),
    }
  },
}
