<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { login, signup } from '../stores/authStore.js'

const route = useRoute()
const router = useRouter()
const mode = ref('login') // 'login' | 'signup'
const email = ref('')
const password = ref('')
const displayName = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  error.value = ''
  if (!email.value || !password.value) { error.value = '이메일과 비밀번호를 입력하세요.'; return }
  loading.value = true
  try {
    if (mode.value === 'login') await login(email.value, password.value)
    else await signup(email.value, password.value, displayName.value.trim())
    router.push(route.query.redirect || '/')
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <section class="card narrow">
    <h1>{{ mode === 'login' ? '로그인' : '회원가입' }}</h1>
    <form @submit.prevent="submit" class="form">
      <label v-if="mode === 'signup'">닉네임
        <input v-model="displayName" maxlength="20" placeholder="리뷰에 표시될 이름" />
      </label>
      <label>이메일 <input v-model="email" type="email" autocomplete="email" /></label>
      <label>비밀번호 <input v-model="password" type="password" autocomplete="current-password" /></label>
      <p v-if="error" class="error">{{ error }}</p>
      <button class="btn" :disabled="loading">{{ loading ? '처리 중…' : mode === 'login' ? '로그인' : '가입하기' }}</button>
    </form>
    <button class="link" @click="mode = mode === 'login' ? 'signup' : 'login'; error = ''">
      {{ mode === 'login' ? '계정이 없나요? 회원가입' : '이미 계정이 있나요? 로그인' }}
    </button>
  </section>
</template>
