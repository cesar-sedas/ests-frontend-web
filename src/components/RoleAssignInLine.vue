<template>
  <div class="d-inline-block">
    <!-- Botón que despliega / esconde checklist -->
    <button class="btn btn-sm btn-primary mb-2" @click="toggle = !toggle">
      <i class="bi bi-person-plus"></i> Roles
    </button>

    <!-- Checklist (se muestra u oculta sin modal) -->
    <div v-if="toggle" class="border rounded p-2 mb-2 bg-light">
      <div
        v-for="r in allowedRoles"
        :key="r.id"
        class="form-check mb-1"
      >
        <input
          class="form-check-input"
          type="checkbox"
          :id="`chk-${user.id}-${r.id}`"
          :checked="modelValue.includes(r.id)"
          @change="toggleRole(r.id)"
        />
        <label class="form-check-label" :for="`chk-${user.id}-${r.id}`">
          {{ r.role_name }}
        </label>
      </div>
      <button class="btn btn-sm btn-success" :disabled="saving" @click="saveRoles">
        <span v-if="saving" class="spinner-border spinner-border-sm me-1"></span>
        Guardar
      </button>
    </div>

    <!-- Botones originales Aprobar / Rechazar -->
    <div class="btn-group btn-group-sm w-100" role="group">
      <button class="btn btn-outline-success" @click="$emit('approve')">
        <i class="bi bi-check-circle"></i> Aprobar
      </button>
      <button class="btn btn-outline-danger" @click="$emit('reject')">
        <i class="bi bi-x-circle"></i> Rechazar
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import api from '../axios'

const props = defineProps({
  user: Object,
  modelValue: Array, // roles actuales del usuario (IDs)
})
const emit = defineEmits(['update:modelValue', 'saved', 'approve', 'reject'])

const auth = useAuthStore()
const toggle = ref(false)
const saving = ref(false)
const allowedRoles = ref([])

onMounted(async () => {
  const { data } = await api.get('/roles')
  allowedRoles.value = filterRoles(data)
})

function filterRoles(roles) {
  const mine = auth.user?.roles?.map(r => r.role_name) ?? []
  if (mine.includes('Supervisor')) return roles
  if (mine.includes('Administrador')) return roles.filter(r => r.role_name !== 'Supervisor')
  if (mine.includes('Director')) return roles.filter(r => ['Docente', 'Estudiante'].includes(r.role_name))
  return []
}

function toggleRole(roleId) {
  const current = [...props.modelValue]
  const idx = current.indexOf(roleId)
  idx === -1 ? current.push(roleId) : current.splice(idx, 1)
  emit('update:modelValue', current)
}

async function saveRoles() {
  saving.value = true
  try {
    await api.post(`/users/${props.user.id}/roles-sync`, { roles: props.modelValue })
    emit('saved')
  } catch (e) {
    alert(e.response?.data?.message || 'Error al guardar roles')
  } finally {
    saving.value = false
  }
}
</script>