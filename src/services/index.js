// 객체 조립: Singleton에서 db를 받아 Repository를 만들고 Decorator로 감싼 뒤 서비스에 주입한다.
import FirebaseClient from '../firebase/firebase.js'
import { GameRepository } from '../data/GameRepository.js'
import { ReviewRepository } from '../data/ReviewRepository.js'
import { withErrorHandling } from '../data/withErrorHandling.js'
import { GameService } from './GameService.js'
import { ReviewService } from './ReviewService.js'

const { db } = FirebaseClient.getInstance()
const gameRepo = withErrorHandling(new GameRepository(db))
const reviewRepo = withErrorHandling(new ReviewRepository(db))

export const gameService = new GameService(gameRepo, reviewRepo)
export const reviewService = new ReviewService(reviewRepo)
