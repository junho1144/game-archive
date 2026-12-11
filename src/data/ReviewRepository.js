// [Repository] reviews 컬렉션 접근 전담
import {
  collection, doc, getDocs, setDoc, deleteDoc, query, where, serverTimestamp,
} from 'firebase/firestore'
import { ReviewAdapter } from './adapters.js'

export const reviewId = (gameId, uid) => `${gameId}_${uid}`

export class ReviewRepository {
  constructor(db) { this.db = db }

  async findAll() {
    const snap = await getDocs(collection(this.db, 'reviews'))
    return snap.docs.map(ReviewAdapter.fromDoc)
  }

  async findByGame(gameId) {
    const q = query(collection(this.db, 'reviews'), where('gameId', '==', gameId))
    const snap = await getDocs(q)
    return snap.docs.map(ReviewAdapter.fromDoc)
  }

  // 문서 ID가 고정되어 있으므로 작성·수정 모두 같은 위치에 저장된다.
  async save(review) {
    await setDoc(doc(this.db, 'reviews', reviewId(review.gameId, review.ownerId)), {
      ...review, updatedAt: serverTimestamp(),
    })
  }

  async remove(gameId, uid) {
    await deleteDoc(doc(this.db, 'reviews', reviewId(gameId, uid)))
  }
}
