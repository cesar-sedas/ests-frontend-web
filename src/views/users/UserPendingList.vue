<template>
  <div>
    <h4 class="mb-3">Solicitudes de cuenta pendientes</h4>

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
            <td>{{ new Date(u.registered_at).toLocaleString() }}</td>
            <td>
              <RoleAssignInLine
                v-model="u.roles"
                :user="u"
                @saved="fetchPendientes"
                @approve="aprobar(u.id)"
                @reject="rechazar(u.id)"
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

const items = ref([])

onMounted(() => fetchPendientes())

async function fetchPendientes() {
  const { data } = await api.get('/users/pending')
  // items.value = data.   //Unica línea original
    items.value = data.map(u => ({
    ...u,
    roles: u.roles?.map(r => r.id) ?? [] // ← array de IDs
  }))
}

async function aprobar(id) {
  if (!confirm('¿Aprobar cuenta?')) return
  await api.patch(`/users/${id}/approve`)
  fetchPendientes()
}

async function rechazar(id) {
  if (!confirm('¿Rechazar cuenta?')) return
  await api.patch(`/users/${id}/reject`)
  fetchPendientes()
}
</script>