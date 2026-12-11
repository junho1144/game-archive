// 제목 중복 검사용 키: 소문자 + 공백 제거 ("Hollow Knight" → "hollowknight")
export function toTitleKey(title) {
  return String(title ?? '').toLowerCase().replace(/\s+/g, '')
}
