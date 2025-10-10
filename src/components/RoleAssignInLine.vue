<template>
  <div class="d-inline-block">
    <!-- Botón que despliega / esconde checklist -->
    <button class="btn btn-outline-primary btn-sm" @click="toggleRoleList">
      <span v-if="loadingRoles" class="spinner-border spinner-border-sm me-2"></span>
      Asignar roles
    </button>

    <!-- Checklist de roles -->
    <div v-if="showRoleList" class="card mt-2 p-2" style="width: 240px;">
      <div v-if="roles.length === 0" class="text-center text-muted small py-2">
        No hay roles disponibles
      </div>
      <div v-else>
        <div v-for="role in roles" :key="role.id" class="form-check">
          <input
            class="form-check-input"
            type="checkbox"
            :id="'role-' + role.id"
            :value="role.id"
            v-model="selectedRoles"
            @change="updateUserRoles"
          />
          <label class="form-check-label" :for="'role-' + role.id">
            {{ role.role_name }}
          </label>
        </div>
      </div>
      <!-- <button class="btn btn-sm btn-success" :disabled="saving || isLoadingRoles || !authStore.isAuthenticated || allowedRoles.length === 0" @click="saveRoles">
        <span v-if="saving" class="spinner-border spinner-border-sm me-1"></span>
        Guardar
      </button> -->
    </div>
    <!-- Botones originales Aprobar / Rechazar -->
    <div class="btn-group btn-group-sm w-100" role="group">
      <button class="btn btn-outline-success" @click="$emit('approve')">
        <i class="bi bi-check-circle"></i> Activar
      </button>
      <button class="btn btn-outline-danger" @click="$emit('reject')">
        <i class="bi bi-x-circle"></i> Rechazar
      </button>
    </div>
  </div>
</template>

<script>
// import axios from 'axios';
import api from '../axios'

export default {
  name: "RoleAssignInLine",

  props: {
    userId: {
      type: Number,
      required: true,
    },
  },

  data() {
    return {
      roles: [],
      selectedRoles: [],
      showRoleList: false,
      loadingRoles: false,
    };
  },

  watch: {
    // Watcher agregado para detectar cambios en userId
    userId: {
      immediate: true,
      handler(newVal) {
        if (newVal) {
          this.loadRoles();
        }
      },
    },
  },

  methods: {
    toggleRoleList() {
      this.showRoleList = !this.showRoleList;
      if (this.showRoleList && this.roles.length === 0) {
        this.loadRoles();
      }
    },

    async loadRoles() {
      try {
        this.loadingRoles = true;

        const [rolesResponse, userRolesResponse] = await Promise.all([
          api.get("/roles"),
          api.get(`/users/${this.userId}/roles`),
        ])
        // La API devuelve directamente un array
        this.roles = rolesResponse.data;
        console.log("Respuesta roles del usuario:", userRolesResponse.data);
        this.selectedRoles = (userRolesResponse.data || []).map(r => r.id);

      } catch (error) {
        console.error("Error cargando roles:", error);
      } finally {
        this.loadingRoles = false;
      }
    },

    async updateUserRoles() {
      try {
        await api.post(`/users/${this.userId}/roles`, {
          roles: this.selectedRoles,
        });
      } catch (error) {
        console.error("Error actualizando roles:", error);
      }
    },
  },
};
</script>

<style scoped>
.card {
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
}
</style>
