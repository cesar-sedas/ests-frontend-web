<template>
  <div class="container d-flex justify-content-center align-items-center min-vh-100">
    <div class="card shadow p-4" style="width: 100%; max-width: 400px;">
      <h4 class="mb-3 text-center">Nueva contraseña</h4>

      <Form @submit="resetPassword" :validation-schema="schema" v-slot="{ errors }">
        <div class="mb-3">
          <label class="form-label">Nueva contraseña</label>
          <Field
            v-model="password"
            name="password"
            type="password"
            class="form-control"
            :class="{ 'is-invalid': errors.password }"
          />
          <div class="invalid-feedback">{{ errors.password }}</div>
        </div>

        <div class="mb-3">
          <label class="form-label">Confirmar contraseña</label>
          <Field
            v-model="password_confirmation"
            name="password_confirmation"
            type="password"
            class="form-control"
            :class="{ 'is-invalid': errors.password_confirmation }"
          />
          <div class="invalid-feedback">{{ errors.password_confirmation }}</div>
        </div>

        <button type="submit" class="btn btn-primary w-100" :disabled="saving">
          <span v-if="saving" class="spinner-border spinner-border-sm me-2"></span>
          Restablecer
        </button>
      </Form>

      <div class="text-center mt-3">
        <router-link :to="{ name: 'Login' }" class="text-decoration-none">
          <i class="bi bi-arrow-left"></i> Regresar al login
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Form, Field } from 'vee-validate'
import * as yup from 'yup'
import { useRoute, useRouter } from 'vue-router'
import api from '../axios'

const route = useRoute()
const router = useRouter()
const password = ref('')
const password_confirmation = ref('')
const saving = ref(false)

// 🔹 Captura el token y el email desde la URL
const token = ref(route.query.token || '')
const email = ref(route.query.email || '') 

onMounted(() => {
  // Validar que el token y el email vengan en el enlace
  if (!token.value || !email.value) {
    alert('Enlace inválido o incompleto')
    router.replace({ name: 'Login' })
  }
})

// 🔹 Validación frontend alineada con el backend (mínimo 6 caracteres)
const schema = yup.object({
  password: yup.string().min(6, 'Mínimo 6 caracteres').required('Campo obligatorio'),
  password_confirmation: yup
    .string()
    .oneOf([yup.ref('password')], 'Las contraseñas no coinciden')
    .required('Confirma tu contraseña')
})

async function resetPassword() {
  saving.value = true
  try {
    // 🔹 Incluimos el email en la petición
    await api.post('/reset-password', {
      email: email.value,
      token: token.value,
      password: password.value,
      password_confirmation: password_confirmation.value
    })
    alert('Contraseña restablecida. Ahora puedes iniciar sesión.')
    router.push({ name: 'Login' })
  } catch (e) {
    alert(e.response?.data?.message || 'Error al restablecer')
  } finally {
    saving.value = false
  }
}
</script>
