<template>
  <div>
    <h4 class="mb-3">Solicitudes de activación de cuenta pendientes</h4>

    <div v-if="!items.length" class="alert alert-info">
      No hay solicitudes pendientes.
    </div>

    <div v-else class="table-responsive">
      <table class="table table-bordered align-middle">
        <thead class="table-light">
          <tr>
            <th>Nombre</th><th>Correo</th><th>Centro</th><th>Fecha solicitud</th><th width="180">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in items" :key="u.id">
            <td>{{ u.first_name }} {{ u.last_name }}</td>
            <td>{{ u.email }}</td>
            <td>{{ u.work_centers[0]?.center_name ?? '-' }}</td>
            <!-- <td>{{ new Date(c.start_date).toLocaleDateString('es-MX', { timeZone: 'UTC' }) }}</td> -->
            <td>{{ new Date(u.registered_at).toLocaleString('es-MX', { timeZone: 'UTC' }) }}</td>
            <td>
              <RoleAssignInLine
                v-model="u.roles"
                :user-id="u.id"
                @saved="fetchPendientes"
                @approve="confirmApprove(u.id, u.first_name, u.last_name)"
                @reject="confirmReject(u.id, u.first_name, u.last_name)"
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../../axios'
// import RoleAssignChecklist from '../../components/RoleAssignChecklist.vue'
import RoleAssignInLine from '../../components/RoleAssignInLine.vue'
import { useConfirmModal } from '../../composables/useConfirmModal'
import { useToastAlert} from '../../composables/useToastAlert'

const confirm = useConfirmModal()
const { toastSuccess, toastError } = useToastAlert()
const items = ref([])

onMounted(() => fetchPendientes())

async function fetchPendientes() {
  const { data } = await api.get('/users/pending')
    items.value = data.map(u => ({
    ...u,
    roles: u.roles?.map(r => r.id) ?? [] // ← array de IDs
  }))
}

async function confirmApprove(id, first_name) {
  console.log('Id: ', id)
  try {
    const ok = await confirm.open(
      'Activar cuenta',
      `¿Desea activar la cuenta de "${first_name}"?`
    )
    if (!ok) return

    // console.log(`[ACTIVE] Enviando petición para ACTIVAR usuario ${first_name}`)
    await api.patch(`/users/${id}/approve`)
    // console.log(`[ACTIVE] Usuario ${id} activado con éxito`)
    toastSuccess(`Usuario ${first_name} activado con éxito`)
    fetchPendientes()
  } catch (err) {
    // console.error('[ACTIVE] Error:', err)
    toastError(err.response?.data?.message || `Error al intentar activar la cuenta del usuario ${first_name}`)
  }
}

async function confirmReject(id, first_name) {
  try {
    const ok = await confirm.open(
      'Rechazar cuenta',
      `¿Desea rechazar la cuenta de "${first_name}"?`
    )
    if (!ok) return

    console.log(`[REJECT] Enviando petición para RECHAZAR la cuenta del usuario ${first_name}`)
    await api.patch(`/users/${id}/reject`)
    console.log(`[REJECT] Usuario ${id} rechazado con éxito`)
    toastSuccess(`Cuenta del usuario ${first_name} rechazada con éxito`)
    // toastSuccess('Usuario rechazado')
    fetchPendientes()
  } catch (err) {
    // console.error('[REJECT] Error:', err)
    toastError(err.response?.data?.message || `Error al intentar rechazar la cuenta del usuario ${first_name}`)
  }
}

</script>