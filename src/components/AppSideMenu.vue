<template>
  <!-- Dashboard completo -->
  <!-- <div v-if="auth.user" class="bg-light border-end p-3" style="width: 220px"> -->
  <!-- <div v-if="auth.activeRole" class="bg-light border-end p-3" style="width: 220px"> -->
  <div class="bg-light border-end p-3" style="width: 220px">
    <!-- mientras no hay rol activo -->
    <ul class="nav flex-column">
      <!-- Documentos (todos excepto Estudiante) -->
      <li v-if="!isStudent" class="nav-item">
        <a class="nav-link collapsed" data-bs-toggle="collapse" href="#menuDocuments">
          <i class="bi bi-folder2-open me-2"></i> Documentos
        </a>
        <div class="collapse ps-3" id="menuDocuments">
          <router-link class="nav-link" :to="{ name: 'DocPlaneaciones' }">Planeaciones</router-link>
        </div>
      </li>
      <!-- Tareas (todos) -->
      <li class="nav-item">
        <a class="nav-link collapsed" data-bs-toggle="collapse" href="#menuTasks">
          <i class="bi bi-list-check me-2"></i> Tareas
        </a>
        <div class="collapse ps-3" id="menuTasks">
          <router-link v-if="!isStudent" class="nav-link" :to="{ name: 'TaskRegister' }">Registrar</router-link>
          <router-link v-if="!isStudent" class="nav-link" :to="{ name: 'TaskDelete' }">Eliminar</router-link>
          <router-link class="nav-link" :to="{ name: 'TaskUpload' }">Subir</router-link>
        </div>
      </li>

      <!-- Usuarios (Admin/Director/Supervisor) -->
      <li v-if="canManageUsers" class="nav-item">
        <a class="nav-link collapsed" data-bs-toggle="collapse" href="#menuUsers">
          <i class="bi bi-people me-2"></i> Usuarios
        </a>
        <div class="collapse ps-3" id="menuUsers">
          <router-link class="nav-link" :to="{ name: 'UserPendingList' }">Pendientes</router-link>
          <router-link class="nav-link" :to="{ name: 'UserDirectCreate' }">Registrar</router-link>
          <router-link v-if="isSupervisor" class="nav-link" :to="{ name: 'UserDeleteList' }">Eliminar</router-link>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup>
  import { computed } from 'vue'
  // import { computed, watchEffect } from 'vue'
  import { useAuthStore } from '../stores/auth'

  const auth = useAuthStore()

  const isStudent = computed(() => auth.activeRole?.role_name === 'Estudiante')

  const isSupervisor = computed(() => auth.activeRole?.role_name === 'Supervisor')

  const canManageUsers = computed(() =>
    ['Administrador', 'Director', 'Supervisor'].includes(auth.activeRole?.role_name)
  )
</script>
