// [Strategy] 정렬 방식을 객체로 분리해 실행 중에 교체한다.
// 목록 화면은 어떤 전략인지 몰라도 strategy.sort(list)만 호출한다.
export const sortStrategies = {
  latest: {
    label: '최신 등록순',
    sort: (games) => [...games].sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0)),
  },
  rating: {
    label: '평점 높은순',
    sort: (games) => [...games].sort((a, b) => (b.stats?.average ?? 0) - (a.stats?.average ?? 0)
      || (b.stats?.count ?? 0) - (a.stats?.count ?? 0)),
  },
  year: {
    label: '출시연도 최신순',
    sort: (games) => [...games].sort((a, b) => b.releaseYear - a.releaseYear),
  },
  title: {
    label: '제목순',
    sort: (games) => [...games].sort((a, b) => a.title.localeCompare(b.title, 'ko')),
  },
}

export function getSortStrategy(key) {
  return sortStrategies[key] ?? sortStrategies.latest
}
