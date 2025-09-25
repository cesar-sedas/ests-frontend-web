// stores/auth.js
import { defineStore } from 'pinia'
import api from '../axios'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || null,
    user: null,
    activeRole: JSON.parse(localStorage.getItem('activeRole')) || null,
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
  },

  actions: {
    /**
     * Inicia sesión
     */
    async login(credentials) {
      try {
        const { data } = await api.post('/auth/login', {
          email: credentials.email,
          password: credentials.password,
        })

        // 🔑 Guardar token
        this.token = data.access_token
        localStorage.setItem('token', this.token)

        // 👤 Guardar usuario
        if (data.user) {
          this.user = data.user
          this.loadActiveRole()
        } else {
          await this.fetchUser()
        }

        return data
      } catch (err) {
        console.error('❌ Error en login:', err.response?.data || err.message || err)
        throw err
      }
    },

    /**
     * Cierra sesión
     */
    logout() {
      this.token = null
      this.user = null
      this.activeRole = null
      localStorage.removeItem('token')
      localStorage.removeItem('activeRole')
    },

    /**
     * Obtiene perfil del usuario desde API
     */
    async fetchUser() {
      if (!this.token) return

      try {
        const { data } = await api.get('/auth/user')
        this.user = data
        this.loadActiveRole()
      } catch (err) {
        console.error('❌ Error al obtener usuario:', err.response?.data || err.message || err)
        this.logout()
      }
    },

    /**
     * Establece el rol activo
     */
    setActiveRole(role) {
      this.activeRole = role
      localStorage.setItem('activeRole', JSON.stringify(role))
    },

    /**
     * Carga el rol activo desde el usuario o localStorage
     */
    loadActiveRole() {
      if (!this.user?.roles?.length) return

      // Si ya hay un rol guardado y aún existe en el usuario → mantenerlo
      if (this.activeRole && this.user.roles.some(r => r.id === this.activeRole.id)) {
        return
      }

      // Si no, tomar el primer rol
      this.setActiveRole(this.user.roles[0])
    },
  },
})
