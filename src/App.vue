<script setup>
import { useRouter } from 'vue-router'
import { authState, logout } from './stores/authStore.js'

const router = useRouter()
async function onLogout() {
  await logout()
  router.push('/')
}
</script>

<template>
<img src="./assets/cat.gif" class="bg-cat" alt="" />
  <header class="topbar">
    <RouterLink to="/" class="brand">🎮 게임 아카이브</RouterLink>
    <nav v-if="authState.ready">
      <template v-if="authState.user">
        <RouterLink to="/games/new" class="btn">게임 등록</RouterLink>
        <span class="muted">{{ authState.user.displayName || authState.user.email }}</span>
        <button class="btn ghost" @click="onLogout">로그아웃</button>
      </template>
      <RouterLink v-else to="/login" class="btn">로그인</RouterLink>
    </nav>
  </header>
  <main class="container">
    <RouterView />
  </main>
</template>
