// [Repository] games / gameTitles 컬렉션 접근을 이 클래스 안에만 둔다.
// 서비스는 Firestore API 대신 findAll(), add() 같은 메서드만 사용한다.
import {
  collection, doc, getDoc, getDocs, writeBatch, updateDoc, serverTimestamp,
} from 'firebase/firestore'
import { GameAdapter } from './adapters.js'

export class GameRepository {
  constructor(db) { this.db = db }

  async findAll() {
    const snap = await getDocs(collection(this.db, 'games'))
    return snap.docs.map(GameAdapter.fromDoc)
  }

  async findById(id) {
    const snap = await getDoc(doc(this.db, 'games', id))
    return snap.exists() ? GameAdapter.fromDoc(snap) : null
  }

  async isTitleTaken(titleKey) {
    const snap = await getDoc(doc(this.db, 'gameTitles', titleKey))
    return snap.exists()
  }

  // games 문서와 gameTitles 색인을 하나의 batch로 저장 → 둘 다 성공하거나 둘 다 실패
  async add(game) {
    const gameRef = doc(collection(this.db, 'games'))
    const batch = writeBatch(this.db)
    const now = serverTimestamp()
    batch.set(gameRef, { ...game, createdAt: now, updatedAt: now })
    batch.set(doc(this.db, 'gameTitles', game.titleKey), { gameId: gameRef.id, ownerId: game.ownerId })
    await batch.commit()
    return gameRef.id
  }

  async update(id, fields) {
    await updateDoc(doc(this.db, 'games', id), { ...fields, updatedAt: serverTimestamp() })
  }
}
