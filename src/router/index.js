// router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'; // <-- ¡IMPORTANTE!

import Login from '../views/Login.vue'
import Dashboard from '../views/Dashboard.vue'
import UserRegister from '../views/users/UserRegister.vue'
import UserPendingList from '../views/users/UserPendingList.vue'
import UserDirectCreate from '../views/users/UserDirectCreate.vue'

const routes = [
  // Si la ruta raíz '/' es el login, no redirijas a dashboard si no hay token.
  // Podrías redirigir a login, o simplemente dejar que /login sea la ruta de inicio por defecto.
  { path: '/', redirect: '/login' }, // Aseguramos que la ruta base vaya al login si no se especifica.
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

      /* ---------- Gestión Académica ---------- */
      { path: 'academic/cycles',          name: 'AcademicCycles',   component: () => import('../views/academic/AcademicCycles.vue') },
      { path: 'academic/cycles-breaks',   name: 'AcademicCyclesBreaks',   component: () => import('../views/academic/AcademicCyclesBreaks.vue') },
      { path: 'academic/evaluation-types',name: 'EvaluationTypes',component: () => import('../views/academic/EvaluationTypes.vue') },
      { path: 'academic/groups',          name: 'Groups',           component: () => import('../views/academic/Groups.vue') },
      { path: 'academic/subjects',        name: 'Subjects',         component: () => import('../views/academic/Subjects.vue') },
      { path: 'academic/group-subject',   name: 'GroupSubject',     component: () => import('../views/academic/GroupSubject.vue') },
      { path: 'academic/work-centers',    name: 'WorkCenters',      component: () => import('../views/academic/WorkCenters.vue') },

      /* ---------- Usuarios ---------- */
      { path: 'users/delete-confirm', name: 'UserDeleteConfirm', component: () => import('../views/users/UserDeleteConfirm.vue') },
      { path: 'users/delete-list', name: 'UserDeleteList', component: () => import('../views/users/UserDeleteList.vue') },
      { path: 'users/create',   name: 'UserDirectCreate', component: UserDirectCreate },
      { path: 'users/register', name: 'UserRegister', component: UserRegister },
      { path: 'users/pending',  name: 'UserPendingList', component: UserPendingList },
    ]
  },
  { path: '/register', name: 'Register', component: () => import('../views/Register.vue') },
  { path: '/forgot-password', name: 'ForgotPassword', component: () => import('../views/ForgotPassword.vue') },
  { path: '/reset-password',  name: 'ResetPassword',  component: () => import('../views/ResetPassword.vue') }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

/*
// Guardia de navegación: ¡AJUSTADO PARA EL LOGIN!
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore();

  // Caso 1: Intentando ir a una ruta protegida y no hay token
  if (to.meta.requiresAuth && !authStore.token) {
    console.log(`Router beforeEach: Ruta ${to.name} requiere autenticación pero no hay token. Redirigiendo a /login.`);
    authStore.logout(); // Asegurar que el estado del store sea limpio
    return next({ name: 'Login' });
  }

  // Caso 2: Hay un token pero el usuario no está cargado en el store
  // y no estamos ya en proceso de carga.
  // SOLO INTENTAMOS CARGAR EL USUARIO SI HAY UN TOKEN Y NO ES LA PÁGINA DE LOGIN O REGISTER
  if (authStore.token && !authStore.user && !authStore.isLoadingUser && to.name !== 'Login' && to.name !== 'Register') {
    console.log('Router beforeEach: Token presente, usuario NO cargado. Iniciando fetchUser...');
    try {
      await authStore.fetchUser();
      console.log('Router beforeEach: fetchUser finalizado. Usuario:', authStore.user);
    } catch (error) {
      console.log('Router beforeEach: Fallo al cargar el usuario, redirigiendo a login.');
      authStore.logout(); // Limpiar el store si la carga falla
      return next({ name: 'Login' });
    }
  }

  // Caso 3: Usuario autenticado intentando ir a Login o Register
  if ((to.name === 'Login' || to.name === 'Register') && authStore.isAuthenticated) {
    console.log(`Router beforeEach: Usuario ya autenticado intentando ir a ${to.name}. Redirigiendo a /dashboard.`);
    return next({ name: 'Dashboard' });
  }

  // Caso 4: Todas las demás condiciones, permitir la navegación
  console.log(`Router beforeEach: Navegación a ${to.name} permitida.`);
  next();
});
*/
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()

  /* 1.  Sin token → login */
  if (to.meta.requiresAuth && !authStore.token) {
    authStore.logout()
    return next({ name: 'Login' })
  }

  /* 2.  Hay token pero usuario NO cargado → esperar fetchUser */
  // if (
  //   authStore.token &&
  //   !authStore.user &&
  //   !authStore.isLoadingUser &&
  //   to.name !== 'Login' &&
  //   to.name !== 'Register'
  // ) {
  //   try {
  //     await authStore.fetchUser()          // ⏳  esperamos
  //   } catch (e) {
  //     authStore.logout()
  //     return next({ name: 'Login' })
  //   }
  // }
if (authStore.token && !authStore.user && !authStore.isLoadingUser && to.name !== 'Login' && to.name !== 'Register') {
  console.log('Router beforeEach: Esperando a que fetchUser termine antes de continuar...');
  await authStore.fetchUser(); // Espera explícitamente a que termine ANTES de montar componentes
}


  /* 3.  Ya autenticado yendo a login/register → dashboard */
  if ((to.name === 'Login' || to.name === 'Register') && authStore.isAuthenticated) {
    return next({ name: 'Dashboard' })
  }

  next()
})  

export default router;