// 서비스 규칙: 게임별 평균 평점(소수 첫째 자리)과 리뷰 수 계산
export function calcStats(reviews) {
  const count = reviews.length
  if (count === 0) return { average: 0, count: 0 }
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0)
  return { average: Math.round((sum / count) * 10) / 10, count }
}

export function groupStatsByGame(reviews) {
  const groups = {}
  for (const r of reviews) (groups[r.gameId] ??= []).push(r)
  return Object.fromEntries(Object.entries(groups).map(([id, list]) => [id, calcStats(list)]))
}
