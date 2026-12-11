// [Adapter] Firestore 문서(DocumentSnapshot, Timestamp)를 화면이 쓰는 일반 객체로 변환한다.
// 화면과 도메인 코드는 Firestore 형식을 몰라도 된다.
const toDate = (v) => (v && typeof v.toDate === 'function' ? v.toDate() : v ?? null)

export const GameAdapter = {
  fromDoc(snap) {
    const d = snap.data()
    return {
      id: snap.id,
      ownerId: d.ownerId,
      title: d.title,
      titleKey: d.titleKey,
      genre: d.genre,
      platforms: d.platforms ?? [],
      releaseYear: d.releaseYear,
      hidden: d.hidden ?? false,
      createdAt: toDate(d.createdAt),
      updatedAt: toDate(d.updatedAt),
    }
  },
}

export const ReviewAdapter = {
  fromDoc(snap) {
    const d = snap.data()
    return {
      id: snap.id,
      ownerId: d.ownerId,
      authorName: d.authorName ?? '익명',
      gameId: d.gameId,
      rating: d.rating,
      comment: d.comment,
      updatedAt: toDate(d.updatedAt),
    }
  },
}
