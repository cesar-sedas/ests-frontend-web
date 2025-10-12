<template>
  <div class="card shadow p-4">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4 class="mb-0">Ciclos Escolares</h4>
      <button class="btn btn-primary" @click="openModal()">
        <i class="bi bi-plus-circle me-1"></i> Nuevo ciclo
      </button>
    </div>

    <!-- Botones de exportación / importación -->
    <div class="row mb-3">
      <div class="col">
        <!-- EXCEL -->
        <BButton
          variant="outline-success"
          size="sm"
          :disabled="loading==='excel'"
          @click="exportExcel"
        >
          <template v-if="loading==='excel'">
            <BSpinner small />
          </template>
          <template v-else>
            Exportar Excel
          </template>
        </BButton>
        
        <!-- PDF -->
        <BButton
          variant="outline-danger"
          size="sm"
          class="ml-2"
          :disabled="loading==='pdf'"
          @click="exportPdf"
        >
          <template v-if="loading==='pdf'">
            <BSpinner small />
          </template>
          <template v-else>
            Exportar PDF
          </template>
        </BButton>

        <!-- CSV -->
        <BButton
          variant="outline-primary"
          size="sm"
          class="ml-2"
          :disabled="loading==='csv'"
          @click="showPreview = true"
        >
          <BSpinner v-if="loading==='csv'" small />
          {{ loading==='csv' ? '' : 'Importar CSV' }}
        </BButton>
      </div>
    </div>

    <!-- Buscador + filtros -->
    <div class="row mb-3">
      <div class="col-md-4">
        <input
          v-model="search"
          type="text"
          class="form-control"
          placeholder="Buscar por nombre..."
        />
      </div>
      <div class="col-md-3">
        <select v-model="filterStatus" class="form-select">
          <option value="">Todos los estados</option>
          <option value="1">Activos</option>
          <option value="0">Inactivos</option>
        </select>
      </div>
      <div class="col-md-2">
        <button class="btn btn-outline-secondary w-100" @click="clearFilters">
          <i class="bi bi-x-circle"></i> Limpiar
        </button>
      </div>
    </div>

    <!-- Tabla -->
    <div class="table-responsive">
      <table class="table table-bordered align-middle">
        
        <!-- Encabezados de la tabla con ordenamiento -->
        <thead class="table-light">
          <tr>
            <th class="pointer" @click="setSort('id')">
              ID
              <i :class="sortIcon('id')"></i>
            </th>
            <th class="pointer" @click="setSort('cycle_name')">
              Nombre
              <i :class="sortIcon('cycle_name')"></i>
            </th>
            <th class="pointer" @click="setSort('start_date')">
              Inicio
              <i :class="sortIcon('start_date')"></i>
            </th>
            <th class="pointer" @click="setSort('end_date')">
              Fin
              <i :class="sortIcon('end_date')"></i>
            </th>
            <th class="pointer" @click="setSort('is_active')">
              Estado
              <i :class="sortIcon('is_active')"></i>
            </th>
            <th width="200">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in cycles" :key="c.id">
            <td>{{ c.id }}</td>
            <td>{{ c.cycle_name }}</td>
            <td>{{ new Date(c.start_date).toLocaleDateString('es-MX', { timeZone: 'UTC' }) }}</td>
            <td>{{ new Date(c.end_date).toLocaleDateString('es-MX', { timeZone: 'UTC' }) }}</td>
            <td>
              <span :class="c.is_active ? 'badge bg-success' : 'badge bg-secondary'">
                {{ c.is_active ? 'Activo' : 'Inactivo' }}
              </span>
            </td>
            <td>
              <!-- Botón Editar ciclo -->
              <BButton 
                v-b-tooltip.hover.top="'Editar ciclo'"
                variant="outline-primary" 
                size="sm" 
                class="me-1" 
                @click="openModal(c)"
              >
                <i class="bi bi-pencil"></i>
              </BButton>

              <!-- Botón Eliminar ciclo -->
              <BButton 
                v-b-tooltip.hover.top="'Eliminar ciclo'"
                variant="outline-danger" 
                size="sm" 
                class="me-1" 
                @click="confirmDelete(c)"
              >
                <i class="bi bi-trash"></i>
              </BButton>

              <!-- Botón Cambiar el estado -->
              <BButton
                v-b-tooltip.hover.top="c.is_active ? 'Desactivar ciclo' : 'Activar ciclo'"
                size="sm"
                :variant="c.is_active ? 'outline-secondary' : 'outline-success'"
                @click="toggleStatus(c)"
              >
                <i :class="c.is_active ? 'bi bi-toggle-on' : 'bi bi-toggle-off'"></i>
              </BButton>
            </td>
          </tr>
          <tr v-if="cycles?.length < 1">
            <td colspan="6" class="text-center text-muted">No hay ciclos para mostrar</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Paginación -->
    <div class="d-flex justify-content-between align-items-center mt-3">
      <small class="text-muted">Mostrando {{ from }} - {{ to }} de {{ total }}</small>
      <Bootstrap5Pagination
        :data="paginationData"
        @pagination-change-page="fetchCycles"
      />
    </div>

    <!-- Importación con vista previa (Componente)-->
    <div class="mt-4">
      <CsvAcademicCyclesPreview
        v-if="showPreview"
        @imported="onImported"
        @cancel="showPreview = false"
      />
    </div>

  </div>

  <!-- Modal Crear/Editar -->
  <Teleport to="body">
    <div v-if="showModal" class="modal fade show d-block" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <Form @submit="saveCycle" :validation-schema="schema" v-slot="{ errors }">
            <div class="modal-header">
              <h5 class="modal-title">{{ editing ? 'Editar' : 'Nuevo' }} Ciclo</h5>
              <button type="button" class="btn-close" @click="closeModal"></button>
            </div>
            <div class="modal-body">
              <div class="mb-3">
                <label class="form-label">Nombre del ciclo</label>
                <Field
                  v-model="form.cycle_name"
                  name="cycle_name"
                  type="text"
                  class="form-control"
                  :class="{ 'is-invalid': errors.cycle_name }"
                />
                <div class="invalid-feedback">{{ errors.cycle_name }}</div>
              </div>

              <div class="row">
                <div class="col-md-6">
                  <label class="form-label">Fecha inicio</label>
                  <Field
                    v-model="form.start_date"
                    name="start_date"
                    type="date"
                    class="form-control"
                    :class="{ 'is-invalid': errors.start_date }"
                  />
                  <div class="invalid-feedback">{{ errors.start_date }}</div>
                </div>
                <div class="col-md-6">
                  <label class="form-label">Fecha fin</label>
                  <Field
                    v-model="form.end_date"
                    name="end_date"
                    type="date"
                    class="form-control"
                    :class="{ 'is-invalid': errors.end_date }"
                  />
                  <div class="invalid-feedback">{{ errors.end_date }}</div>
                </div>
              </div>

              <div class="form-check mt-3">
                <input
                  v-model="form.is_active"
                  class="form-check-input"
                  type="checkbox"
                  id="activeCheck"
                />
                <label class="form-check-label" for="activeCheck">Activo</label>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" @click="closeModal">Cancelar</button>
              <button type="submit" class="btn btn-primary" :disabled="saving">
                <span v-if="saving" class="spinner-border spinner-border-sm me-1"></span>
                Guardar
              </button>
            </div>
          </Form>
        </div>
      </div>
    </div>
  </Teleport>

</template>

<script setup>
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { Form, Field } from 'vee-validate'
import * as yup from 'yup'
import api from '../../axios'
import { Bootstrap5Pagination } from 'laravel-vue-pagination'
import { BButton, BSpinner, vBTooltip} from 'bootstrap-vue-next'
import axios from 'axios' 
import CsvAcademicCyclesPreview from '../../components/CsvAcademicCyclesPreview.vue'
import { useToastAlert} from '../../composables/useToastAlert'
import { useConfirmModal } from '../../composables/useConfirmModal'

const confirm = useConfirmModal()
const { toastSuccess, toastError } = useToastAlert()

// Estado
const cycles = ref([])
const search = ref('')
const filterStatus = ref('')
const showModal = ref(false)
const saving = ref(false)
const editing = ref(false)
const form = reactive({
  id: null,
  cycle_name: '',
  start_date: '',
  end_date: '',
  is_active: true
})
const showPreview = ref(false) // muestra/oculta vista previa
const loading = ref(null)         // null | 'excel' | 'pdf' | 'csv'

// Paginación
const paginationData = ref({})
const from = computed(() => paginationData.value.from || 0)
const to = computed(() => paginationData.value.to || 0)
const total = computed(() => paginationData.value.total || 0)

// orden actual
const sortField = ref('start_date') // columna por defecto
const sortDirection = ref('asc')   // ascendente


// URL base para enlaces de exportación
const baseUrl = ref(import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api')

// Esquema de validación
const schema = yup.object({
  cycle_name: yup.string().required('El nombre es obligatorio').max(9),
  start_date: yup.date().required('La fecha de inicio es obligatoria'),
  end_date: yup
    .date()
    .required('La fecha de fin es obligatoria')
    .min(yup.ref('start_date'), 'La fecha de fin debe ser posterior a la de inicio')
})

// CRUD funciones
function openModal(cycle = null) {
  editing.value = !!cycle
  if (cycle) {
    Object.assign(form, {
      id: cycle.id,
      cycle_name: cycle.cycle_name,
      start_date: toInputDate(cycle.start_date),
      end_date: toInputDate(cycle.end_date),
      is_active: toBool(cycle.is_active)
    })
  } else {
    Object.assign(form, {
      id: null,
      cycle_name: '',
      start_date: '',
      end_date: '',
      is_active: true
    })
  }
  showModal.value = true // abre el modal
}

function closeModal() {
  showModal.value = false
}

async function saveCycle() {
  saving.value = true
  try {
    const payload = { ...form }
    if (editing.value) {
      await api.patch(`/academic-cycles/${form.id}`, payload)
    } else {
      await api.post('/academic-cycles', payload)
    }
    closeModal()
    fetchCycles()
    // toastSuccess('Ciclo académico guardado exitosamente.'); 
  } catch (e) {
    const responseData = e.response?.data;
    // console.log('Respuesta de error completa:', responseData); // Para depuración

    // Verificar si responseData es un objeto y si sus valores son arrays (errores de validación)
    if (responseData && typeof responseData === 'object' && !Array.isArray(responseData)) {
      const errorMessages = [];
      for (const key in responseData) {
        if (Object.prototype.hasOwnProperty.call(responseData, key) && Array.isArray(responseData[key])) {
          errorMessages.push(...responseData[key]);
        }
      }

      if (errorMessages.length > 0) {
        // alert(errorMessages.join('\n'));
        toastError(errorMessages.join('<br>'));
        return; // Detenemos la ejecución aquí si ya mostramos los errores específicos
      }
    }

    // Si no se encontraron errores de validación específicos, intentar con un mensaje general
    if (responseData && responseData.message) {
      // alert(responseData.message);
      toastError(responseData.message);
    } else {
      // alert('Error al guardar. Por favor, inténtelo de nuevo.');
      toastError('Error al guardar. Por favor intente de nuevo.')
    }
  } finally {
    saving.value = false
  }
}

async function fetchCycles(page = 1) {
  const params = { 
    page, 
    search: search.value  || '', 
    status: filterStatus.value !== '' ? filterStatus.value : '', 
    sort: sortField.value || 'start_date', 
    direction: sortDirection.value,
  }
  const { data } = await api.get('/academic-cycles', { params })
  console.log('RESPONSE', data)
  // data = { current_page, data:[...], total, ... }
  cycles.value = data.data // array de ciclos
  paginationData.value = data // objeto paginado
}

function clearFilters() {
  search.value = ''
  filterStatus.value = ''
  fetchCycles()
}

// async function confirmDelete(cycle) {
//   if (!confirm(`¿Eliminar el ciclo "${cycle.cycle_name}"?`)) return
//   try {
//     await api.delete(`/academic-cycles/${cycle.id}`)
//     fetchCycles()
//   } catch (e) {
//     // alert(e.response?.data?.message || 'Error al eliminar')
//     toastError(e.response?.data?.message || 'Error al eliminar')
//   }
// }

async function confirmDelete(cycle) {
  try {
    const ok = await confirm.open(
      'Eliminar ciclo escolar',
      `¿Desea eliminar el ciclo "${cycle.cycle_name}"?`
    )
    if (!ok) return

    console.log(`[DELETE] Enviando petición para ciclo ID ${cycle.cycle_name}`)
    await api.delete(`/academic-cycles/${cycle.id}`)
    console.log(`[DELETE] Ciclo ${cycle.id} eliminado con éxito`)
    toastSuccess(`Ciclo ${cycle.cycle_name} eliminado con éxito`)
    // toastSuccess('Ciclo eliminado')
    fetchCycles()
  } catch (err) {
    console.error('[DELETE] Error:', err)
    toastError(err.response?.data?.message || 'Error al eliminar el ciclo')
  }
}

async function toggleStatus(cycle) {
  try {
    await api.patch(`/academic-cycles/${cycle.id}/toggle-status`)
    fetchCycles()
  } catch (e) {
    alert(e.response?.data?.message || 'Error al cambiar estado')
  }
}

async function importFile(evt) {
  const file = evt.target.files[0]
  if (!file) return

  const formData = new FormData()
  formData.append('file', file)

  saving.value = true
  try {
    await api.post('/academic-cycles/import-csv', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    fetchCycles()
    alert('Importación finalizada')
  } catch (e) {
    alert(e.response?.data?.message || 'Error al importar')
  } finally {
    saving.value = false
    evt.target.value = '' // limpia input
  }
}

async function exportExcel() {
  loading.value = 'excel'
  try {
    const res = await api.get('/academic-cycles/export-excel', { 
      responseType: 'blob',
    })
    downloadBlob(res.data, 'ciclos-escolares.xlsx')
  } catch (e) {
    // console.error("Error al exportar Excel:", e.response || e) 
    // alert('No se pudo generar el Excel. Revise la consola para más detalles.')
    toastError('No se pudo generar el Excel. Revise la consola para más detalles.')
  } finally {
    loading.value = null
  }
}

async function exportPdf() {
  loading.value = 'pdf'
  try {
    const res = await api.get('/academic-cycles/export-pdf', { 
      responseType: 'blob',
    })
    downloadBlob(res.data, 'ciclos-escolares.pdf')
  } catch (e) {
    // console.error("Error al exportar PDF:", e.response || e) 
    // alert('No se pudo generar el PDF. Revise la consola para más detalles.')
    toastError('No se pudo generar el PDF. Revise la consola para más detalles.')
  } finally {
    loading.value = null
  }
}


function downloadBlob(blob, filename) {
  const url = window.URL.createObjectURL(new Blob([blob]))
  const a = document.createElement('a')
  a.style.display = 'none'
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  window.URL.revokeObjectURL(url)
  document.body.removeChild(a)
}


function onImported(count) {
  fetchCycles() // recarga tabla
  // alert(`Se importaron ${count} ciclos`)
  toastSuccess(`Se importaron ${count} ciclos`)
}

// Funciones para ordenamiento
function setSort(field) {
  // si es la misma columna cambia dirección
  if (sortField.value === field) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    // nueva columna ascendente por defecto
    sortField.value = field
    sortDirection.value = 'asc'
  }
  // vuelve a la página 1
  fetchCycles(1)
}

function sortIcon(field) {
  if (sortField.value !== field) return 'bi bi-arrow-down-up text-muted'
  return sortDirection.value === 'asc'
    ? 'bi bi-arrow-up text-primary'
    : 'bi bi-arrow-down text-primary'
}


function toInputDate (dateStr) {   // dateStr = '2024-07-05' o '05/07/2024'
  if (!dateStr) return ''
  // si ya viene con guiones, devuélvela tal cual
  if (dateStr.includes('-')) return dateStr.slice(0, 10)   // 2024-07-05 00:00:00 → 2024-07-05
  // si viene con barras invierte
  const [d, m, y] = dateStr.split('/')
  return `${y}-${m}-${d}`
}

function toBool (v) {                 // 1 / 0 → true / false
  return Boolean(Number(v))
}

// Hooks
onMounted(() => fetchCycles())
watch([search, filterStatus], () => fetchCycles(1))
</script>

<style scoped>
.modal.show {
  background: rgba(0, 0, 0, 0.4);
}
.pointer { 
  cursor: pointer; user-select: none; 
}
</style>