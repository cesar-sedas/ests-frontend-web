<template>
  <div class="container d-flex justify-content-center align-items-center vh-100">
    <div class="card shadow p-4" style="width: 100%; max-width: 400px;">
      <h3 class="text-center mb-4">Iniciar sesión</h3>
      <form @submit.prevent="handleLogin">
        <div class="mb-3">
          <label class="form-label">Correo electrónico</label>
          <input v-model="email" type="email" class="form-control" required />
        </div>
        <div class="mb-3">
          <label class="form-label">Contraseña</label>
          <input v-model="password" type="password" class="form-control" required />
        </div>
        <button type="submit" class="btn btn-primary w-100">Entrar</button>
        <small class="d-block text-center mt-3">
            ¿No tienes cuenta? <router-link :to="{name:'Register'}">Regístrate aquí</router-link>
        </small>
        <small class="d-block text-center mt-2">
          <router-link :to="{ name: 'ForgotPassword' }" class="text-decoration-none">
            ¿Olvidaste tu contraseña?
          </router-link>
        </small>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'
import { useToastAlert } from '../composables/useToastAlert'

const { toastSuccess, toastError } = useToastAlert()
const email = ref('')
const password = ref('')
const auth = useAuthStore()
const router = useRouter()

async function handleLogin() {
  try {
    await auth.login({ 
      email: email.value, 
      password: password.value 
    })
    router.push('/dashboard')
  } catch (err) {
    if (err.response) {
      console.error('Error en login, verifique sus datos', err.response.status, err.response.data)
      toastError('Error en login, por favor verifique sus datos y que su cuenta esté activa', err.response.status, err.response.data)
    } else if (err.request) {
      console.error('Error en login: sin respuesta del servidor', err.request)
      toastError('Error en login: sin respuesta del servidor', err.request)
    } else {
      console.error('Error en login ', err.message)
      toastError('Error en login ', err.message)
    }
    // alert('Credenciales incorrectas')
    // toastError('Credenciales incorrectas')
  }
}

</script>


