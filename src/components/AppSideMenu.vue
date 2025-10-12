<template>
  <div class="bg-light border-end p-3" style="width: 220px">
    <ul class="nav flex-column">
      <!-- Documentos -->
      <li v-if="!isStudent" class="nav-item">
        <a class="nav-link" @click="toggleMenu('documents')">
          <i class="bi bi-folder2-open me-2"></i> Documentos
          <i class="bi" :class="openMenu === 'documents' ? 'bi-chevron-up' : 'bi-chevron-down'"></i>
        </a>
        <div v-show="openMenu === 'documents'" class="ps-3">
          <router-link class="nav-link" :to="{ name: 'DocPlaneaciones' }">Planeaciones</router-link>
        </div>
      </li>

      <!-- Tareas -->
      <li class="nav-item">
        <a class="nav-link" @click="toggleMenu('tasks')">
          <i class="bi bi-list-check me-2"></i> Tareas
          <i class="bi" :class="openMenu === 'tasks' ? 'bi-chevron-up' : 'bi-chevron-down'"></i>
        </a>
        <div v-show="openMenu === 'tasks'" class="ps-3">
          <router-link v-if="!isStudent" class="nav-link" :to="{ name: 'TaskRegister' }">Registrar</router-link>
          <router-link v-if="!isStudent" class="nav-link" :to="{ name: 'TaskDelete' }">Eliminar</router-link>
          <router-link class="nav-link" :to="{ name: 'TaskUpload' }">Subir</router-link>
        </div>
      </li>

      <!-- Gestión Académica -->
      <li v-if="canManageAcademics" class="nav-item">
        <a class="nav-link" @click="toggleMenu('academic')">
          <i class="bi bi-journal-bookmark me-2"></i> Gestión Académica
          <i class="bi" :class="openMenu === 'academic' ? 'bi-chevron-up' : 'bi-chevron-down'"></i>
        </a>
        <div v-show="openMenu === 'academic'" class="ps-3">
          <router-link class="nav-link" :to="{ name: 'AcademicCycles' }">Ciclos Escolares</router-link>
          <router-link class="nav-link" :to="{ name: 'AcademicCyclesBreaks' }">Vacaciones, Festivos, Etc.</router-link>
          <router-link class="nav-link" :to="{ name: 'EvaluationTypes' }">Tipos de Evaluación</router-link>
          <router-link class="nav-link" :to="{ name: 'Groups' }">Grupos</router-link>
          <router-link class="nav-link" :to="{ name: 'Subjects' }">Materias</router-link>
          <router-link class="nav-link" :to="{ name: 'GroupSubject' }">Asignación Grupo-Materia</router-link>
          <router-link class="nav-link" :to="{ name: 'WorkCenters' }">Centros de Trabajo</router-link>
        </div>
      </li>

      <!-- Usuarios -->
      <li v-if="canManageUsers" class="nav-item">
        <a class="nav-link" @click="toggleMenu('users')">
          <i class="bi bi-people me-2"></i> Usuarios
          <i class="bi" :class="openMenu === 'users' ? 'bi-chevron-up' : 'bi-chevron-down'"></i>
        </a>
        <div v-show="openMenu === 'users'" class="ps-3">
          <router-link class="nav-link" :to="{ name: 'UserPendingList' }">Pendientes</router-link>
          <router-link class="nav-link" :to="{ name: 'UserDirectCreate' }">Registrar</router-link>
          <router-link v-if="isSupervisor" class="nav-link" :to="{ name: 'UserDeleteList' }">Eliminar</router-link>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()

// Variable para controlar qué menú está abierto
const openMenu = ref(null)

function toggleMenu(menu) {
  // Si se hace clic en el mismo menú, se cierra
  openMenu.value = openMenu.value === menu ? null : menu
}

const isStudent = computed(() => auth.activeRole?.role_name === 'Estudiante')
const isSupervisor = computed(() => auth.activeRole?.role_name === 'Supervisor')

const canManageUsers = computed(() =>
  ['Administrador', 'Director', 'Supervisor'].includes(auth.activeRole?.role_name)
)

const canManageAcademics = computed(() =>
  ['Administrador', 'Director', 'Supervisor'].includes(auth.activeRole?.role_name)
)
</script>

<style scoped>
.nav-link {
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.ps-3 .nav-link {
  padding-left: 1rem;
}

.nav-link i.bi-chevron-down,
.nav-link i.bi-chevron-up {
  font-size: 0.8rem;
}
</style>
