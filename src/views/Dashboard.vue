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
    <AppTopBar :user="auth.user" @logout="handleLogout" />
    <div class="d-flex flex-grow-1">
      <AppSideMenu />
      <main class="flex-fill p-4 overflow-auto"><router-view /></main>
    </div>
    <AppFooter class="mt-auto" />
  </div>

  <!-- 3. Si al final no hay usuario -->
  <div v-else class="text-center p-5">
    Redirigiendo al login...
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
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
    // Si no hay usuario, intenta traerlo desde backend
    if (!auth.user) {
      await auth.fetchUser()
      // console.log('Usuario cargado desde backend:', auth.user)
    }
    console.log('Usuario en store:', auth.user)
    // ✅ siempre asegura un rol activo
    if (!auth.activeRole && auth.user?.roles?.length) {
      auth.setActiveRole(auth.user.roles[0])
      // console.log('Rol activo asignado:', auth.activeRole)
    }
  } catch (e) {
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

// Si en algún momento el usuario se borra del store → redirigir
watch(() => auth.user, (val) => {
  if (!val) router.replace('/login')
})
</script>
