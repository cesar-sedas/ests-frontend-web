// stores/auth.js
import { defineStore } from 'pinia'
import api from '../axios'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('token'),
    activeRole: null,
    isLoadingUser: false,
  }),

  getters: {
    // Un getter más robusto para isAuthenticated
    isAuthenticated: (state) => !!state.token && !!state.user && state.user.roles && state.user.roles.length > 0,
  },

  actions: {
    setActiveRole(role) {
      this.activeRole = role
      localStorage.setItem('activeRoleId', role?.id ?? '')
    },

    loadActiveRole() {
      const savedId = localStorage.getItem('activeRoleId')
      if (savedId && this.user?.roles?.length) {
        const found = this.user.roles.find(r => r.id === parseInt(savedId))
        this.activeRole = found ?? this.user.roles[0] ?? null
      } else {
        this.activeRole = this.user?.roles?.[0] ?? null
      }
    },

    async login(credentials) {
      const { data } = await api.post('/auth/login', {
        email: credentials.email,
        password: credentials.password
      })

      // console.log('TOKEN recibido:', data.access_token)
      // console.log('Usuario recibido:', data.user)

      this.token = data.access_token
      localStorage.setItem('token', this.token)
      // console.log('Token guardado en localStorage')
 
      if (data.user) {
        this.user = data.user
        this.loadActiveRole()
        // console.log('Usuario cargado desde login:', this.user)
      } else {
        // console.log('Fetching user profile after login...')
        await this.fetchUser()
      }

      return data
    },

    async fetchUser() {
      if (!this.token || this.isLoadingUser) {
        return;
      }
      this.isLoadingUser = true;
      try {
        const { data: userData } = await api.get('/auth/user-profile');
        console.log('👤 AuthStore: Datos de usuario recibidos de la API:', userData);

        // --- ¡CAMBIO CLAVE AQUÍ! ---
        // En lugar de this.user = userData, vamos a asignar propiedades individualmente
        // Esto asegura que Pinia mantenga la reactividad del objeto 'user'
        // y que la propiedad 'roles' se establezca o actualice correctamente.
        if (!this.user) { // Si el usuario es null, lo inicializamos
          this.user = {};
        }

        // Asignar todas las propiedades del userData al objeto reactivo this.user
        Object.assign(this.user, userData);

        // Asegurarnos de que 'roles' siempre sea un array
        if (!this.user.roles) {
            this.user.roles = [];
        }

        console.log('👤 AuthStore: Usuario y roles después de asignación:', this.user.roles);

        this.loadActiveRole();
        return this.user;
      } catch (error) {
        console.error('AuthStore: Error al cargar el perfil de usuario:', error);
        this.logout();
        throw error;
      } finally {
        this.isLoadingUser = false;
      }
    },

    async logout() {
      this.token = null
      this.user = null
      this.activeRole = null
      localStorage.removeItem('token')
      localStorage.removeItem('activeRoleId')
    },   
  },
})