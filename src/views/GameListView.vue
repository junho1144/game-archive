<script setup>
import { ref, watch } from 'vue'
import { gameService } from '../services/index.js'
import { authState } from '../stores/authStore.js'
import { GENRES, PLATFORMS } from '../domain/constants.js'
import { sortStrategies } from '../domain/sortStrategies.js'

const games = ref([])
const loading = ref(true)
const error = ref('')
const sortKey = ref('latest')
const genre = ref('')
const platform = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    games.value = await gameService.listGames({
      sortKey: sortKey.value, genre: genre.value, platform: platform.value, uid: authState.user?.uid,
    })
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

watch([sortKey, genre, platform, () => authState.user?.uid], load, { immediate: true })
</script>

<template>
  <section>
    <div class="toolbar">
      <select v-model="genre"><option value="">전체 장르</option><option v-for="g in GENRES" :key="g">{{ g }}</option></select>
      <select v-model="platform"><option value="">전체 플랫폼</option><option v-for="p in PLATFORMS" :key="p">{{ p }}</option></select>
      <select v-model="sortKey">
        <option v-for="(s, key) in sortStrategies" :key="key" :value="key">{{ s.label }}</option>
      </select>
    </div>

    <p v-if="loading" class="muted">불러오는 중…</p>
    <p v-else-if="error" class="error">{{ error }}</p>
    <p v-else-if="games.length === 0" class="empty">조건에 맞는 게임이 없습니다. 첫 게임을 등록해 보세요.</p>

    <ul v-else class="grid">
      <li v-for="g in games" :key="g.id" class="card game">
        <RouterLink :to="`/games/${g.id}`">
          <h3>{{ g.title }} <span v-if="g.hidden" class="badge">숨김</span></h3>
          <p class="muted">{{ g.genre }} · {{ g.releaseYear }}</p>
          <p class="chips"><span v-for="p in g.platforms" :key="p" class="chip">{{ p }}</span></p>
          <p class="rating">★ {{ g.stats.count ? g.stats.average.toFixed(1) : '-' }} <span class="muted">({{ g.stats.count }})</span></p>
        </RouterLink>
      </li>
    </ul>
  </section>
</template>
