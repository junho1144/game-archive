// [Singleton] Firebase 앱·인증·DB 인스턴스를 앱 전체에서 하나만 만들어 공유한다.
import { initializeApp, getApps } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

class FirebaseClient {
  static #instance = null

  constructor() {
    if (FirebaseClient.#instance) {
      throw new Error('FirebaseClient.getInstance()를 사용하세요.')
    }
    const config = {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID,
    }
    this.app = getApps()[0] ?? initializeApp(config)
    this.auth = getAuth(this.app)
    this.db = getFirestore(this.app)
  }

  static getInstance() {
    if (!FirebaseClient.#instance) {
      FirebaseClient.#instance = new FirebaseClient()
    }
    return FirebaseClient.#instance
  }
}

export default FirebaseClient
