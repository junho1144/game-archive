// Firebase 없이 가짜 Repository를 주입해 서비스 규칙(Facade)을 검증한다.
import { describe, it, expect, beforeEach } from 'vitest'
import { GameService } from '../src/services/GameService.js'

class FakeGameRepo {
  games = []
  async findAll() { return this.games }
  async findById(id) { return this.games.find((g) => g.id === id) ?? null }
  async isTitleTaken(key) { return this.games.some((g) => g.titleKey === key) }
  async add(game) { const id = `g${this.games.length + 1}`; this.games.push({ ...game, id }); return id }
  async update(id, fields) { Object.assign(await this.findById(id), fields) }
}
const fakeReviewRepo = { async findAll() { return [{ gameId: 'g1', rating: 4 }] } }

const A = { uid: 'A' }
const B = { uid: 'B' }
const input = { title: 'Celeste', genre: '퍼즐', platforms: ['PC'], releaseYear: 2018 }

describe('GameService 서비스 규칙', () => {
  let repo, service
  beforeEach(() => { repo = new FakeGameRepo(); service = new GameService(repo, fakeReviewRepo) })

  it('로그인하지 않으면 등록 거절', async () => {
    await expect(service.registerGame(input, null)).rejects.toThrow('로그인')
  })
  it('같은 제목(대소문자·공백 무시) 중복 등록 거절', async () => {
    await service.registerGame(input, A)
    await expect(service.registerGame({ ...input, title: ' CELESTE ' }, B)).rejects.toThrow('이미 등록된')
  })
  it('다른 사용자는 수정 불가', async () => {
    const id = await service.registerGame(input, A)
    await expect(service.updateGame(id, { ...input, releaseYear: 2000 }, B)).rejects.toThrow('등록자만')
    expect((await repo.findById(id)).releaseYear).toBe(2018)
  })
  it('숨긴 게임은 등록자에게만 목록에 보임', async () => {
    const id = await service.registerGame(input, A)
    await service.setHidden(id, true, A)
    expect(await service.listGames({ uid: B.uid })).toHaveLength(0)
    expect(await service.listGames({ uid: A.uid })).toHaveLength(1)
  })
  it('목록에 평균 평점이 붙음', async () => {
    await service.registerGame(input, A)
    const [g] = await service.listGames()
    expect(g.stats).toEqual({ average: 4, count: 1 })
  })
})
