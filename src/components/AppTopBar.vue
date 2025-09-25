<template>
  <nav class="navbar navbar-expand-sm navbar-dark bg-primary sticky-top shadow">
    <div class="container-fluid">
      <!-- Logo izquierdo -->
      <a class="navbar-brand d-flex align-items-center" href="#">
        <img src="../assets/logo-ct.png" alt="Logo" height="32" class="me-2" />
      </a>

      <!-- Título centrado -->
      <span class="navbar-text mx-auto text-white fw-bold">
        Gestión de Tareas y Documentos - Portal
      </span>

      <!-- Bloque derecho -->
      <div class="d-flex align-items-center gap-3 text-white">
        <!-- Foto / ícono usuario + edición rápida -->
        <UserQuickEdit />

        <!-- Nombre completo -->
        <span class="d-none d-sm-block">{{ user.first_name }} {{ user.last_name }}</span>

        <!-- Selector centro -->
        <select v-model="selectedCenter" class="form-select form-select-sm w-auto">
          <option v-for="c in centers" :key="c.id" :value="c.id">
            {{ c.center_code }}
          </option>
        </select>

        <!-- Selector rol -->
        <!-- <select
        v-if="auth.user?.roles && auth.user.roles.length > 1"
        v-model="selectedRole"
        class="form-select form-select-sm w-auto"
        > -->
        <!-- <select
        v-if="auth.user && auth.user.roles && auth.user.roles.length > 1"
        v-model="selectedRole"
        class="form-select form-select-sm w-auto"
        > -->
        <select
            v-if="auth.user?.roles?.length > 1"
            v-model="selectedRole"
            class="form-select form-select-sm w-auto"
          >
          <option v-for="r in auth.user.roles" :key="r.id" :value="r">
            {{ r.role_name }}
          </option>
        </select>

        <!-- Logout -->
        <button class="btn btn-sm btn-outline-light" @click="$emit('logout')">
          <i class="bi bi-box-arrow-right"></i> Salir
        </button>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import api from '../axios'
import { useAuthStore } from '../stores/auth'
import UserQuickEdit from './UserQuickEdit.vue'

const props = defineProps({ user: Object })
const emit = defineEmits(['logout', 'changeCenter', 'changeRole'])

const centers = ref([])
const roles = ref([])
const selectedCenter = ref(null)

const auth = useAuthStore()

// 🔑 computed con getter/setter para sincronizar con el store
const selectedRole = computed({
  get: () => auth.activeRole,
  set: (role) => {
    auth.setActiveRole(role)
    emit('changeRole', role)
  }
})


onMounted(async () => {
  // Centros asignados
  const { data: c } = await api.get(`/users/${props.user.id}/work-centers`)
  centers.value = c
  selectedCenter.value = c[0]?.id

  // Roles asignados
  const { data: r } = await api.get(`/users/${props.user.id}/roles`)
  roles.value = r
  if (r.length) {
    selectedRole.value = r[0] // ✅ ya funciona porque tiene setter
  }
})

watch(selectedCenter, id => emit('changeCenter', id))
</script>
