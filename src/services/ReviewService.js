import { reviewValidator } from '../domain/validators.js'
import { calcStats } from '../domain/reviewStats.js'

export class ReviewService {
  constructor(reviewRepo) { this.reviewRepo = reviewRepo }

  async getReviews(gameId) {
    const reviews = await this.reviewRepo.findByGame(gameId)
    return { reviews, stats: calcStats(reviews) }
  }

  async saveReview(gameId, input, user) {
    if (!user) throw new Error('로그인이 필요합니다.')
    const error = reviewValidator.validate(input)
    if (error) throw new Error(error)
    await this.reviewRepo.save({
      gameId,
      ownerId: user.uid,
      authorName: user.displayName || user.email?.split('@')[0] || '익명',
      rating: Number(input.rating),
      comment: input.comment.trim(),
    })
  }

  deleteReview(gameId, user) {
    return this.reviewRepo.remove(gameId, user.uid)
  }
}
