import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/Login.vue'
import Dashboard from '../views/Dashboard.vue'
import UserRegister from '../views/users/UserRegister.vue'
import UserPendingList from '../views/users/UserPendingList.vue'
import UserDirectCreate from '../views/users/UserDirectCreate.vue'

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', name: 'Login', component: Login },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard,
    meta: { requiresAuth: true },
    children: [
      /* ---------- Documentos ---------- */
      { path: 'documents/planeaciones', name: 'DocPlaneaciones', component: () => import('../views/docs/Planeaciones.vue') },

      /* ---------- Tareas ---------- */
      { path: 'tasks/register',   name: 'TaskRegister', component: () => import('../views/tasks/TaskRegister.vue') },
      { path: 'tasks/delete',     name: 'TaskDelete',   component: () => import('../views/tasks/TaskDelete.vue') },
      { path: 'tasks/upload',     name: 'TaskUpload',   component: () => import('../views/tasks/TaskUpload.vue') },

      /* ---------- Usuarios (nueva opción) ---------- */
      { path: 'users/delete-confirm', name: 'UserDeleteConfirm', component: () => import('../views/users/UserDeleteConfirm.vue') },
      { path: 'users/delete-list', name: 'UserDeleteList', component: () => import('../views/users/UserDeleteList.vue') },
      { path: 'users/create',   name: 'UserDirectCreate', component: UserDirectCreate },
      { path: 'users/register', name: 'UserRegister', component: UserRegister },
      { path: 'users/pending',  name: 'UserPendingList', component: UserPendingList },
    ]
  },
  { path: '/register', name: 'Register', component: () => import('../views/Register.vue') }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Guardia de navegación simple
router.beforeEach(async (to, from, next) => {
  const token = localStorage.getItem('token')

  if (to.meta.requiresAuth && !token) {
    next('/login')
  } else if (!to.meta.requiresAuth && token && to.name === 'Login') {
    next('/dashboard')
  } else {
    next()
  }
})

export default router