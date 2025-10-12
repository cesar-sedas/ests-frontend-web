<template>
  <div class="card shadow p-4">
    <h4 class="mb-3">Eliminar usuarios</h4>

    <!-- Buscador -->
    <div class="row mb-3">
      <div class="col-md-6">
        <input
          v-model="search"
          type="text"
          class="form-control"
          placeholder="Buscar por nombre o email..."
        />
      </div>
    </div>

    <!-- Tabla -->
    <div class="table-responsive">
      <table class="table table-bordered align-middle">
        <thead class="table-light">
          <tr>
            <th>Nombre</th>
            <th>Email</th>
            <th>Centro</th>
            <th width="120">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in filtered" :key="u.id">
            <td>{{ u.first_name }} {{ u.last_name }}</td>
            <td>{{ u.email }}</td>
            <td>{{ u.work_centers[0]?.center_name ?? '-' }}</td>
            <td>
              <button class="btn btn-sm btn-danger" @click="openModal(u)">
                <i class="bi bi-trash"></i> Eliminar
              </button>
            </td>
          </tr>
          <tr v-if="!filtered.length">
            <td colspan="4" class="text-center text-muted">No hay usuarios</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal de confirmación -->
    <Teleport to="body">
      <div v-if="modal" class="modal fade show d-block" tabindex="-1">
        <div class="modal-dialog modal-sm">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">Confirmar</h5>
              <button type="button" class="btn-close" @click="closeModal"></button>
            </div>
            <div class="modal-body">
              ¿Eliminar a <strong>{{ selected?.first_name }} {{ selected?.last_name }}</strong>?
            </div>
            <div class="modal-footer">
              <button class="btn btn-secondary" @click="closeModal">Cancelar</button>
              <button class="btn btn-danger" :disabled="deleting" @click="deleteUser">
                <span v-if="deleting" class="spinner-border spinner-border-sm me-2"></span>
                Eliminar
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../../axios'
import { useToastAlert} from '../../composables/useToastAlert'

const { toastError } = useToastAlert()

const users = ref([])
const search = ref('')
const modal = ref(false)
const selected = ref(null)
const deleting = ref(false)

onMounted(() => fetchUsers())

async function fetchUsers() {
  const { data } = await api.get('/users/lite-with-center')
  users.value = data
}

const filtered = computed(() =>
  users.value.filter(u =>
    `${u.first_name} ${u.last_name} ${u.email}`
      .toLowerCase()
      .includes(search.value.toLowerCase())
  )
)

function openModal(user) {
  selected.value = user
  modal.value = true
}

function closeModal() {
  modal.value = false
  selected.value = null
}

async function deleteUser() {
  deleting.value = true
  try {
    await api.delete(`/users/${selected.value.id}`)
    users.value = users.value.filter(u => u.id !== selected.value.id)
    closeModal()
  } catch (e) {
    // alert(e.response?.data?.message || 'Error al eliminar')
    toastError(e.response?.data?.message || 'Error al eliminar')
  } finally {
    deleting.value = false
  }
}
</script>

<style scoped>
.modal.show {
  background-color: rgba(0, 0, 0, 0.45);
}
</style>