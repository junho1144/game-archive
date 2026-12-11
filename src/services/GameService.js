// [Facade] 화면은 GameService의 간단한 메서드만 호출한다.
// 내부에서 검증(Chain) → 생성(Factory) → 중복 확인·저장(Repository) → 통계 계산 → 정렬(Strategy)을 조합한다.
import { gameValidator } from '../domain/validators.js'
import { GameFactory } from '../domain/GameFactory.js'
import { groupStatsByGame } from '../domain/reviewStats.js'
import { getSortStrategy } from '../domain/sortStrategies.js'

export class GameService {
  constructor(gameRepo, reviewRepo) {
    this.gameRepo = gameRepo
    this.reviewRepo = reviewRepo
  }

  async listGames({ sortKey = 'latest', genre = '', platform = '', uid = null } = {}) {
    const [games, reviews] = await Promise.all([this.gameRepo.findAll(), this.reviewRepo.findAll()])
    const stats = groupStatsByGame(reviews)
    const visible = games
      .filter((g) => !g.hidden || g.ownerId === uid) // 숨긴 게임은 등록자에게만 보임
      .filter((g) => !genre || g.genre === genre)
      .filter((g) => !platform || g.platforms.includes(platform))
      .map((g) => ({ ...g, stats: stats[g.id] ?? { average: 0, count: 0 } }))
    return getSortStrategy(sortKey).sort(visible)
  }

  getGame(id) {
    return this.gameRepo.findById(id)
  }

  async registerGame(input, user) {
    if (!user) throw new Error('로그인이 필요합니다.')
    const error = gameValidator.validate(input)
    if (error) throw new Error(error)
    const game = GameFactory.create(input, user.uid)
    if (await this.gameRepo.isTitleTaken(game.titleKey)) {
      throw new Error('이미 등록된 게임 제목입니다.')
    }
    return this.gameRepo.add(game)
  }

  async updateGame(id, input, user) {
    const game = await this.gameRepo.findById(id)
    if (!game) throw new Error('게임을 찾을 수 없습니다.')
    if (game.ownerId !== user?.uid) throw new Error('등록자만 수정할 수 있습니다.')
    const error = gameValidator.validate({ ...input, title: game.title })
    if (error) throw new Error(error)
    await this.gameRepo.update(id, GameFactory.createUpdate(input))
  }

  async setHidden(id, hidden, user) {
    const game = await this.gameRepo.findById(id)
    if (game?.ownerId !== user?.uid) throw new Error('등록자만 숨길 수 있습니다.')
    await this.gameRepo.update(id, { hidden })
  }
}
