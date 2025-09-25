<template>
  <div class="card shadow p-4" style="max-width: 600px;">
    <h4 class="mb-3">Eliminar usuario</h4>

    <!-- Buscador / selector -->
    <div class="mb-3">
      <label class="form-label">Selecciona usuario</label>
      <select v-model="selectedUserId" class="form-select">
        <option value="">-- Seleccione --</option>
        <option v-for="u in users" :key="u.id" :value="u.id">
          {{ u.first_name }} {{ u.last_name }} ({{ u.email }})
        </option>
      </select>
    </div>

    <!-- Confirmación -->
    <div v-if="selectedUserId" class="alert alert-warning">
      <i class="bi bi-exclamation-triangle"></i>
      ¿Confirmas que deseas <strong>eliminar</strong> este usuario?
      <br>Esta acción no se puede deshacer.
    </div>

    <!-- Botones -->
    <div class="d-flex justify-content-end gap-2">
      <router-link :to="{name:'Dashboard'}" class="btn btn-secondary">
        Cancelar
      </router-link>
      <button
        class="btn btn-danger"
        :disabled="!selectedUserId || deleting"
        @click="confirmDelete"
      >
        <span v-if="deleting" class="spinner-border spinner-border-sm me-2"></span>
        Eliminar
      </button>
    </div>

    <!-- Resultado -->
    <div v-if="success" class="alert alert-success mt-3 mb-0">
      Usuario eliminado correctamente.
    </div>
    <div v-if="error" class="alert alert-danger mt-3 mb-0">
      {{ error }}
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../../axios'

const router = useRouter()
const users = ref([])
const selectedUserId = ref('')
const deleting = ref(false)
const success = ref(false)
const error = ref('')

onMounted(() => fetchUsers())

async function fetchUsers() {
  const { data } = await api.get('/users/lite') // solo id, nombre, email
  users.value = data
}

async function confirmDelete() {
  if (!confirm('¿Eliminar definitivamente este usuario?')) return
  deleting.value = true
  try {
    await api.delete(`/users/${selectedUserId.value}`)
    success.value = true
    setTimeout(() => router.push({ name: 'Dashboard' }), 1500)
  } catch (e) {
    error.value = e.response?.data?.message || 'Error al eliminar'
  } finally {
    deleting.value = false
  }
}
</script>