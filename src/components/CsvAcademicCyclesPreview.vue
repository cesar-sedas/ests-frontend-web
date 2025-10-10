<template>
  <div class="card shadow p-4">
    <h5 class="mb-3">Vista previa de importación - Ciclos escolares</h5>

    <!-- Cargar archivo -->
    <div class="mb-3">
      <label class="btn btn-primary btn-sm">
        <i class="bi bi-upload"></i> Seleccionar CSV
        <input type="file" accept=".csv" class="d-none" @change="onFileChange" />
      </label>
      <small class="text-muted ms-2">Columnas: nombre, inicio, fin, activo (1/0)</small>
    </div>
    <!-- <div class="mb-3">
      <BButton
        variant="outline-primary"
        size="sm"
        class="ml-2"
        :disabled="loading==='csv'"
        @click="showImportModal = true"
      >
        <BSpinner v-if="loading==='csv'" small />
        {{ loading==='csv' ? '' : 'Importar CSV' }}
      </BButton>
    </div> -->

    <!-- Tabla previa -->
    <div v-if="rows.length" class="table-responsive">
      <table class="table table-bordered table-sm">
        <thead class="table-light">
          <tr>
            <th>Nombre</th>
            <th>Inicio</th>
            <th>Fin</th>
            <th>Activo</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(r, i) in rows" :key="i" :class="rowClass(r)">
            <td>{{ r.cycle_name }}</td>
            <td>{{ r.start_date }}</td>
            <td>{{ r.end_date }}</td>
            <td>{{ r.is_active ? 'Sí' : 'No' }}</td>
            <td>
              <i :class="r._valid ? 'bi bi-check-circle text-success' : 'bi bi-x-circle text-danger'"></i>
              <small class="d-block text-muted">{{ r._error || 'OK' }}</small>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Botones de acción -->
    <div v-if="rows.length" class="d-flex justify-content-end gap-2 mt-3">
      <button class="btn btn-secondary" @click="reset">Cancelar</button>
      <button class="btn btn-success" :disabled="!validRows.length" @click="confirmImport">
        Importar válidos ({{ validRows.length }})
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import Papa from 'papaparse'
import api from '../axios'
import { useToastAlert } from '../composables/useToastAlert'

// const { toastSuccess, toastError } = useToastAlert()
const { toastError } = useToastAlert()

const emit = defineEmits(['imported', 'cancel'])

const rows = ref([])
const fileName = ref('')
const loading   = ref(null)          // null |'csv'

// Carga y parsea CSV
async function onFileChange(e) {
  // loading.value = 'csv'
  const file = e.target.files[0]
  try {
    if (!file) return
    fileName.value = file.name
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: results => {
        rows.value = results.data.map((r, i) => validateRow(r, i))
      },
      // error: err => alert('Error leyendo el archivo: ' + err.message)
      error: err => toastError('Error leyendo el archivo: ' + err.message)
    })
  } finally {
    // loading.value = null
  }
}

// Valida cada fila
function validateRow(raw, index) {
  const row = {
    cycle_name: String(raw.nombre || '').trim(),
    start_date: String(raw.inicio || '').trim(),
    end_date: String(raw.fin || '').trim(),
    is_active: (raw.activo || '1') === '1',
    _valid: true,
    _error: ''
  }

  // nombre único y no vacío
  if (!row.cycle_name) {
    row._valid = false
    row._error = 'Nombre requerido'
    return row
  }

  // fechas válidas y lógicas
  const start = parseFlexibleDate(row.start_date); // Usamos nuestra función flexible
  const end = parseFlexibleDate(row.end_date);     // Usamos nuestra función flexible

  if (isNaN(start.getTime()) || isNaN(end.getTime()) || start >= end) {
    row._valid = false
    row._error = 'Fechas inválidas o fin ≤ inicio'
    return row
  }

  // Si todo es válido hasta aquí, puedes formatear las fechas a un formato estándar (ISO)
  // antes de devolverlas para asegurar la consistencia en el backend
  row.start_date = start.toISOString().split('T')[0]; // YYYY-MM-DD
  row.end_date = end.toISOString().split('T')[0];     // YYYY-MM-DD

  return row
}
// solo válidos
const validRows = computed(() => rows.value.filter(r => r._valid))

function reset() {
  rows.value = []
  fileName.value = ''
  emit('cancel')
}

// confirmar importación
async function confirmImport() {
  try {
    await api.post('/academic-cycles/import-preview', { rows: validRows.value })
    emit('imported', validRows.value.length)
    reset()
  } catch (e) {
    // alert(e.response?.data?.message || 'Error al importar')
    toastError(e.response?.data?.message || 'Error al importar')
  }
}

function rowClass(row) {
  return row._valid ? '' : 'table-danger'
}

// Función auxiliar para parsear fechas de forma flexible
function parseFlexibleDate(dateString) {
  // Intentar formatos comunes: YYYY-MM-DD, MM/DD/YYYY, DD/MM/YYYY, MM-DD-YYYY, etc.

  // 1. Formato YYYY-MM-DD (ISO 8601) - es el más fiable para new Date()
  if (dateString.match(/^\d{4}-\d{2}-\d{2}$/)) {
    return new Date(dateString + 'T00:00:00');
  }

  // 2. Formato DD/MM/YY o DD/MM/YYYY o DD-MM-YYYY
  let parts = dateString.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2}|\d{4})$/);
  if (parts) {
    let day = parseInt(parts[1], 10);
    let month = parseInt(parts[2], 10);
    let year = parseInt(parts[3], 10);

    // Ajustar año de 2 dígitos (YY) a 4 dígitos (YYYY)
    if (year < 100) {
      year = (year > 50 ? 1900 : 2000) + year; // Asume que 00-50 es 20xx y 51-99 es 19xx
    }

    // Nota: El mes en JavaScript es 0-indexado (0 para Enero, 11 para Diciembre)
    // El orden DD/MM/YYYY se mapea a new Date(year, month - 1, day)
    const date = new Date(year, month - 1, day);

    // Verificar si la fecha es válida después de la construcción
    // y si los componentes coinciden para evitar fechas desbordadas (ej. 30 de febrero)
    if (date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day) {
      return date;
    }
  }

  // 3. Formato MM/DD/YY o MM/DD/YYYY o MM-DD-YYYY
  // Si los formatos anteriores fallan, se intenta con MM/DD
  parts = dateString.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2}|\d{4})$/);
  if (parts) {
    let month = parseInt(parts[1], 10);
    let day = parseInt(parts[2], 10);
    let year = parseInt(parts[3], 10);

    if (year < 100) {
      year = (year > 50 ? 1900 : 2000) + year;
    }

    const date = new Date(year, month - 1, day);
    if (date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day) {
      return date;
    }
  }

  // Si ninguno de los formatos anteriores funciona, new Date() intentará su propio parseo.
  // Es menos fiable para DD/MM/YY, pero podría funcionar para otros formatos.
  const genericDate = new Date(dateString + 'T00:00:00');
  if (!isNaN(genericDate.getTime())) {
    return genericDate;
  }

  return new Date('Invalid Date'); // Retornar una fecha inválida si no se pudo parsear
}
</script>