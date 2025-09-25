import { defineStore } from 'pinia'
import api from '../axios'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('token') || null
  }),
  getters: {
    isAuthenticated: (state) => !!state.token,
    hasRole: (state) => (role) => state.user?.roles?.some(r => r.name === role),
    },
  actions: {
    async login(email, password) {
      try {
        const res = await api.post('/auth/login', { email, password })
        this.token = res.data.access_token
        this.user = res.data.user
        localStorage.setItem('token', this.token)
        return true
      } catch (err) {
        console.error(err)
        return false
      }
    },

    /*
    async fetchUser() {
    const { data } = await api.get('/auth/user-profile')
    this.user = data
    },
    */
    async fetchUser() {
      if (!this.token) return
      try {
          const res = await api.get('/auth/user-profile')
          this.user = res.data  // ← asegúrate que incluya roles
      } catch (e) {
        this.user = null
        this.token = null
        localStorage.removeItem('token')
        throw e
      }
    },

    async logout() {
        try {
            await api.post('/auth/logout')   //cierra sesión en Laravel
        } catch (e) {
            console.warn('Error al cerrar sesión', e)
        } finally {
            this.token = null
            this.user  = null
            localStorage.removeItem('token')
        }
    }

  }
})