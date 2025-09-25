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
        <!-- Foto / ícono usuario -->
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
        <select
          v-if="auth.user && auth.user.roles && auth.user.roles.length > 1"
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
const selectedCenter = ref(null)

const auth = useAuthStore()

// 🔑 Computed reactivo para roles (getter + setter)
const selectedRole = computed({
  get: () => auth.activeRole,
  set: (role) => {
    auth.setActiveRole(role)
    emit('changeRole', role)
  },
})

onMounted(async () => {
  // Centros asignados
  try {
    const { data: c } = await api.get(`/users/${props.user.id}/work-centers`)
    centers.value = c
    selectedCenter.value = c[0]?.id
  } catch (e) {
    console.error('❌ Error cargando centros:', e)
  }

  // ⚡ Roles: ya los trae el usuario en login/fetchUser → no hace falta reconsultar
  if (auth.user?.roles?.length && !auth.activeRole) {
    selectedRole.value = auth.user.roles[0]
  }
})

// 🔍 Emitir cuando cambie el centro
watch(selectedCenter, (id) => emit('changeCenter', id))
</script>
