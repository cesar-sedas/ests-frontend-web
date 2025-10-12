<template>
  <div class="container d-flex justify-content-center align-items-center min-vh-100">
    <div class="card shadow p-4" style="width: 100%; max-width: 400px;">
      <h4 class="mb-3 text-center">Restablecer contraseña</h4>

      <Form @submit="sendReset" :validation-schema="schema" v-slot="{ errors }">
        <div class="mb-3">
          <label class="form-label">Correo electrónico</label>
          <Field
            v-model="email"
            name="email"
            type="email"
            class="form-control"
            :class="{ 'is-invalid': errors.email }"
          />
          <div class="invalid-feedback">{{ errors.email }}</div>
        </div>

        <button type="submit" class="btn btn-primary w-100" :disabled="sending">
          <span v-if="sending" class="spinner-border spinner-border-sm me-2"></span>
          Enviar enlace
        </button>
      </Form>

      <div v-if="sent" class="alert alert-success mt-3 mb-0">
        <i class="bi bi-check-circle"></i> Te hemos enviado un enlace a tu correo.
      </div>

      <div class="text-center mt-3">
        <router-link :to="{ name: 'Login' }" class="text-decoration-none">
          <i class="bi bi-arrow-left"></i> Regresar al login
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Form, Field } from 'vee-validate'
import * as yup from 'yup'
import { useRouter } from 'vue-router'
import api from '../axios'

const router = useRouter()
const email = ref('')
const sending = ref(false)
const sent = ref(false)

const schema = yup.object({
  email: yup.string().email('Correo inválido').required('Campo obligatorio')
})

async function sendReset() {
  sending.value = true
  try {
    await api.post('/forgot-password', { email: email.value })
    sent.value = true
  } catch (e) {
    const msg = e.response?.data?.message || 'Error al enviar'
    alert(msg)
  } finally {
    sending.value = false
  }
}
</script>