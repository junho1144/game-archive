<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { gameService } from '../services/index.js'
import { authState } from '../stores/authStore.js'
import { GENRES, PLATFORMS, MIN_YEAR, MAX_YEAR } from '../domain/constants.js'

const props = defineProps({ id: String })
const router = useRouter()
const isEdit = computed(() => !!props.id)
const form = ref({ title: '', genre: '', platforms: [], releaseYear: new Date().getFullYear() })
const error = ref('')
const saving = ref(false)

onMounted(async () => {
  if (!isEdit.value) return
  try {
    const game = await gameService.getGame(props.id)
    if (!game) { error.value = '게임을 찾을 수 없습니다.'; return }
    if (game.ownerId !== authState.user?.uid) { error.value = '등록자만 수정할 수 있습니다.'; return }
    form.value = { title: game.title, genre: game.genre, platforms: [...game.platforms], releaseYear: game.releaseYear }
  } catch (e) { error.value = e.message }
})

async function submit() {
  error.value = ''
  saving.value = true
  try {
    if (isEdit.value) {
      await gameService.updateGame(props.id, form.value, authState.user)
      router.push(`/games/${props.id}`)
    } else {
      const id = await gameService.registerGame(form.value, authState.user)
      router.push(`/games/${id}`)
    }
  } catch (e) {
    error.value = e.message // 실패 시 화면에 남아 있고 성공처럼 이동하지 않음
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="card narrow">
    <h1>{{ isEdit ? '게임 정보 수정' : '게임 등록' }}</h1>
    <form @submit.prevent="submit" class="form">
      <label>제목
        <input v-model="form.title" :disabled="isEdit" maxlength="50" />
        <small v-if="isEdit" class="muted">제목은 등록 후 변경할 수 없습니다.</small>
      </label>
      <label>장르
        <select v-model="form.genre"><option value="" disabled>선택</option><option v-for="g in GENRES" :key="g">{{ g }}</option></select>
      </label>
      <fieldset>
        <legend>플랫폼</legend>
        <label v-for="p in PLATFORMS" :key="p" class="check"><input type="checkbox" :value="p" v-model="form.platforms" /> {{ p }}</label>
      </fieldset>
      <label>출시연도 <input v-model.number="form.releaseYear" type="number" :min="MIN_YEAR" :max="MAX_YEAR" /></label>
      <p v-if="error" class="error">{{ error }}</p>
      <button class="btn" :disabled="saving">{{ saving ? '저장 중…' : '저장' }}</button>
    </form>
  </section>
</template>
