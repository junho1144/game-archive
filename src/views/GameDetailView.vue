<script setup>
import { ref, computed, watch } from 'vue'
import { gameService, reviewService } from '../services/index.js'
import { authState } from '../stores/authStore.js'

const props = defineProps({ id: String })
const game = ref(null)
const reviews = ref([])
const stats = ref({ average: 0, count: 0 })
const loading = ref(true)
const error = ref('')
const form = ref({ rating: 5, comment: '' })
const formError = ref('')
const saving = ref(false)

const uid = computed(() => authState.user?.uid)
const isOwner = computed(() => game.value && game.value.ownerId === uid.value)
const myReview = computed(() => reviews.value.find((r) => r.ownerId === uid.value))

async function loadReviews() {
  const res = await reviewService.getReviews(props.id)
  reviews.value = res.reviews
  stats.value = res.stats
  if (myReview.value) form.value = { rating: myReview.value.rating, comment: myReview.value.comment }
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    game.value = await gameService.getGame(props.id)
    if (!game.value) error.value = '게임을 찾을 수 없습니다.'
    else await loadReviews()
  } catch (e) { error.value = e.message } finally { loading.value = false }
}

async function saveReview() {
  formError.value = ''
  saving.value = true
  try {
    await reviewService.saveReview(props.id, form.value, authState.user)
    await loadReviews()
  } catch (e) { formError.value = e.message } finally { saving.value = false }
}

async function deleteReview() {
  formError.value = ''
  try {
    await reviewService.deleteReview(props.id, authState.user)
    form.value = { rating: 5, comment: '' }
    await loadReviews()
  } catch (e) { formError.value = e.message }
}

async function toggleHidden() {
  try {
    await gameService.setHidden(props.id, !game.value.hidden, authState.user)
    game.value = await gameService.getGame(props.id)
  } catch (e) { error.value = e.message }
}

watch(() => [props.id, uid.value], load, { immediate: true })
</script>

<template>
  <p v-if="loading" class="muted">불러오는 중…</p>
  <p v-else-if="error && !game" class="error">{{ error }}</p>
  <section v-else class="detail">
    <div class="card">
      <h1>{{ game.title }} <span v-if="game.hidden" class="badge">숨김</span></h1>
      <p>장르: {{ game.genre }} · 출시: {{ game.releaseYear }}</p>
      <p class="chips"><span v-for="p in game.platforms" :key="p" class="chip">{{ p }}</span></p>
      <p class="rating big">★ {{ stats.count ? stats.average.toFixed(1) : '-' }} <span class="muted">리뷰 {{ stats.count }}개</span></p>
      <p v-if="error" class="error">{{ error }}</p>
      <div v-if="isOwner" class="actions">
        <RouterLink :to="`/games/${game.id}/edit`" class="btn ghost">수정</RouterLink>
        <button class="btn ghost" @click="toggleHidden">{{ game.hidden ? '다시 공개' : '숨기기' }}</button>
      </div>
    </div>

    <div class="card">
      <h2>{{ myReview ? '내 리뷰 수정' : '리뷰 작성' }}</h2>
      <form v-if="authState.user" @submit.prevent="saveReview" class="form">
        <label>평점
          <select v-model.number="form.rating"><option v-for="n in [5,4,3,2,1]" :key="n" :value="n">{{ '★'.repeat(n) }} ({{ n }})</option></select>
        </label>
        <label>한줄평 <input v-model="form.comment" maxlength="100" placeholder="100자 이내" /></label>
        <p v-if="formError" class="error">{{ formError }}</p>
        <div class="actions">
          <button class="btn" :disabled="saving">{{ saving ? '저장 중…' : '저장' }}</button>
          <button v-if="myReview" type="button" class="btn ghost" @click="deleteReview">삭제</button>
        </div>
      </form>
      <p v-else class="muted"><RouterLink to="/login">로그인</RouterLink> 후 리뷰를 작성할 수 있습니다.</p>
    </div>

    <div class="card">
      <h2>리뷰</h2>
      <p v-if="reviews.length === 0" class="empty">아직 리뷰가 없습니다.</p>
      <ul v-else class="reviews">
        <li v-for="r in reviews" :key="r.id">
          <strong>{{ '★'.repeat(r.rating) }}</strong> {{ r.comment }}
          <span class="muted">— {{ r.authorName }}</span>
        </li>
      </ul>
    </div>
  </section>
</template>
