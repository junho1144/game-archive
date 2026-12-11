import { createRouter, createWebHashHistory } from 'vue-router'
import { waitForAuth } from './stores/authStore.js'
import GameListView from './views/GameListView.vue'
import GameDetailView from './views/GameDetailView.vue'
import GameFormView from './views/GameFormView.vue'
import LoginView from './views/LoginView.vue'

// Hash 방식(#/games/..)을 쓰면 JCloud 웹서버에 별도 설정 없이 새로고침해도 404가 나지 않는다.
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: GameListView },
    { path: '/login', component: LoginView },
    { path: '/games/new', component: GameFormView, meta: { requiresAuth: true } },
    { path: '/games/:id', component: GameDetailView, props: true },
    { path: '/games/:id/edit', component: GameFormView, props: true, meta: { requiresAuth: true } },
  ],
})

router.beforeEach(async (to) => {
  if (!to.meta.requiresAuth) return true
  const user = await waitForAuth()
  return user ? true : { path: '/login', query: { redirect: to.fullPath } }
})

export default router
