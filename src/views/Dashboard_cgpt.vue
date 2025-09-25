<template>
  <!-- 1. Mientras verificamos -->
  <div v-if="checking" class="d-flex justify-content-center align-items-center vh-100">
    <div class="spinner-border text-primary" role="status">
      <span class="visually-hidden">Verificando sesión...</span>
    </div>
  </div>

  <!-- 2. Una vez que sabemos que hay usuario -->
  <div v-else-if="auth.user" class="d-flex flex-column min-vh-100">
    <AppLoading v-if="loading" mensaje="Cerrando sesión..." />

    <!-- TopBar con usuario -->
    <AppTopBar :user="auth.user" @logout="handleLogout" />

    <div class="d-flex flex-grow-1">
      <AppSideMenu :user="auth.user" />
      <main class="flex-fill p-4 overflow-auto">
        <router-view />
      </main>
    </div>

    <AppFooter class="mt-auto" />
  </div>

  <!-- 3. Si al final no hay usuario -->
  <div v-else class="text-center p-5">
    Redirigiendo al login...
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'
import AppLoading from '../components/AppLoading.vue'
import AppTopBar from '../components/AppTopBar.vue'
import AppSideMenu from '../components/AppSideMenu.vue'
import AppFooter from '../components/AppFooter.vue'

const auth = useAuthStore()
const router = useRouter()
const loading = ref(false)
const checking = ref(true)

onMounted(async () => {
  try {
    // Si no hay usuario cargado aún
    if (!auth.user) {
      await auth.fetchUser()
    }

    // Si no hay rol activo, selecciona el primero
    if (!auth.activeRole && auth.user?.roles?.length) {
      auth.setActiveRole(auth.user.roles[0])
    }
  } catch (e) {
    console.error('❌ Error al verificar sesión:', e)
    auth.logout()
    router.replace('/login')
    return
  }
  checking.value = false
})

async function handleLogout() {
  loading.value = true
  await auth.logout()
  loading.value = false
  router.push('/login')
}

// 🔍 Si el usuario desaparece del store → redirigir
watch(
  () => auth.user,
  (val) => {
    if (!val) router.replace('/login')
  }
)
</script>
