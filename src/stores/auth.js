import { defineStore } from 'pinia'
import api from '../axios'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('token'),
    activeRole: null,
  }),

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

      console.log('🔑 TOKEN recibido:', data.access_token)
      console.log('👤 Usuario recibido:', data.user)

      this.token = data.access_token
      localStorage.setItem('token', this.token)
      console.log('✅ Token guardado en localStorage')
 
      if (data.user) {
        this.user = data.user
        this.loadActiveRole()
        console.log('👤 Usuario cargado desde login:', this.user)
      } else {
        console.log('🔄 Fetching user profile after login...')
        await this.fetchUser()
      }

      return data
    },

    async fetchUser() {
      const { data } = await api.get('/auth/user-profile')
      console.log('👤 Usuario cargado:', data)
      this.user = data
      this.loadActiveRole()
      return data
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
