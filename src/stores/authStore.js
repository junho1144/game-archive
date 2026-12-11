// [Observer] AuthSubject가 로그인 상태(Subject)를 갖고, 화면·라우터(Observer)가 구독한다.
// 상태가 바뀌면 notify()로 모든 구독자에게 알린다.
import { reactive } from 'vue'
import {
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  signOut, updateProfile,
} from 'firebase/auth'
import FirebaseClient from '../firebase/firebase.js'

const AUTH_MESSAGES = {
  'auth/invalid-credential': '이메일 또는 비밀번호가 올바르지 않습니다.',
  'auth/invalid-email': '이메일 형식이 올바르지 않습니다.',
  'auth/email-already-in-use': '이미 가입된 이메일입니다.',
  'auth/weak-password': '비밀번호는 6자 이상이어야 합니다.',
  'auth/too-many-requests': '시도가 너무 많습니다. 잠시 후 다시 시도하세요.',
}
const authError = (e) => new Error(AUTH_MESSAGES[e.code] ?? '로그인 처리 중 오류가 발생했습니다.')

class AuthSubject {
  #observers = new Set()
  user = null
  ready = false

  subscribe(observer) {
    this.#observers.add(observer)
    if (this.ready) observer(this.user)
    return () => this.#observers.delete(observer) // 구독 해제 함수
  }

  notify() {
    for (const observer of this.#observers) observer(this.user)
  }

  setUser(user) {
    this.user = user
    this.ready = true
    this.notify()
  }
}

export const authSubject = new AuthSubject()
const { auth } = FirebaseClient.getInstance()
onAuthStateChanged(auth, (u) => authSubject.setUser(u ? { uid: u.uid, email: u.email, displayName: u.displayName } : null))

// Vue 화면용 Observer: 구독해서 반응형 상태로 반영
export const authState = reactive({ user: null, ready: false })
authSubject.subscribe((user) => { authState.user = user; authState.ready = true })

export function waitForAuth() {
  return new Promise((resolve) => {
    const unsubscribe = authSubject.subscribe((user) => { queueMicrotask(() => unsubscribe()); resolve(user) })
  })
}

export async function login(email, password) {
  try { await signInWithEmailAndPassword(auth, email, password) } catch (e) { throw authError(e) }
}

export async function signup(email, password, displayName) {
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    if (displayName) await updateProfile(cred.user, { displayName })
    authSubject.setUser({ uid: cred.user.uid, email, displayName })
  } catch (e) { throw authError(e) }
}

export const logout = () => signOut(auth)
