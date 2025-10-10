<template>
  <td>
    <!-- Botón que abre el checklist -->
    <button class="btn btn-sm btn-primary" @click="open = true">
      <i class="bi bi-person-plus"></i> Roles
    </button>

    <!-- Checklist (Teleport al body para que quede encima de todo) -->
    <Teleport to="body">
      <div v-if="open" class="modal fade show d-block" tabindex="-1">
        <div class="modal-dialog modal-sm">
          <div class="modal-content">
            <div class="modal-header">
              <h6 class="modal-title">Asignar roles</h6>
              <button type="button" class="btn-close" @click="close"></button>
            </div>
            <div class="modal-body">
              <div
                v-for="r in allowedRoles"
                :key="r.id"
                class="form-check"
              >
                <input
                  class="form-check-input"
                  type="checkbox"
                  :id="`chk-${user.id}-${r.id}`"
                  :checked="modelValue.includes(r.id)"
                  @change="toggle(r.id)"
                />
                <label class="form-check-label" :for="`chk-${user.id}-${r.id}`">
                  {{ r.role_name }}
                </label>
              </div>
            </div>
            <div class="modal-footer">
              <button class="btn btn-secondary" @click="close">Cancelar</button>
              <button class="btn btn-success" :disabled="saving" @click="save">
                <span v-if="saving" class="spinner-border spinner-border-sm me-2"></span>
                Guardar
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </td>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../axios'
import { useToastAlert } from '../composables/useToastAlert'

const { toastSuccess, toastError } = useToastAlert()

const props = defineProps({
  user: Object,
  modelValue: Array, // roles actuales del usuario
})

const emit = defineEmits(['update:modelValue', 'saved'])

const open = ref(false)
const saving = ref(false)
const allRoles = ref([])          // todos los roles del sistema
const allowedRoles = ref([])      // solo los que el logueado PUEDE asignar

onMounted(async () => {
  // obtenemos TODOS los roles
  const { data } = await api.get('/roles')
  allRoles.value = data
  // filtramos según las reglas de negocio
  allowedRoles.value = filterRoles(allRoles.value)
})

/* ---------- LÓGICA DE PERMISOS ---------- */
function filterRoles(roles) {
  const me = useAuthStore().user
  const myRoles = me?.roles?.map(r => r.role_name) ?? []

  if (myRoles.includes('Supervisor')) return roles
  if (myRoles.includes('Administrador')) return roles.filter(r => r.role_name !== 'Supervisor')
  if (myRoles.includes('Director')) return roles.filter(r => ['Docente', 'Estudiante'].includes(r.role_name))
  // Docente / Estudiante → no puede asignar
  return []
}

/* ---------- MÉTODOS DEL COMPONENTE ---------- */
function toggle(roleId) {
  const current = [...props.modelValue]
  const idx = current.indexOf(roleId)
  idx === -1 ? current.push(roleId) : current.splice(idx, 1)
  emit('update:modelValue', current)
}

async function save() {
  saving.value = true
  try {
    await api.post(`/users/${props.user.id}/roles-sync`, {
      roles: props.modelValue
    })
    emit('saved')
    close()
  } catch (e) {
    // alert(e.response?.data?.message || 'Error al guardar roles')
    toastError(e.response?.data?.message || 'Error al guardar roles')
  } finally {
    saving.value = false
  }
}

function close() {
  open.value = false
}
</script>

<style scoped>
.modal.show { background: rgba(0,0,0,.4); }
</style>