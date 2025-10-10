import { useToast } from 'bootstrap-vue-next'
import '../assets/toast-animations.css'
import { h } from 'vue'

export function useToastAlert() {
  const toast = useToast()

  // 🎨 Diccionario de íconos por tipo
  const icons = {
    success: '✅',
    info: 'ℹ️',
    warning: '⚠️',
    error: '❌',
    notify: '🔔',
    rocket: '🚀',
    danger: '🛑'
  }

  /**
   * Crea y muestra un toast totalmente configurable.
   * El parámetro `duration` controla el tiempo de vida real (en ms).
   */
  const createCustomToast = ({
    title = '',
    body = '',
    variant = 'info',
    icon = '',
    pos = 'top-center',
    duration = 2000,
    animation = 'fade-in-up'
  } = {}) => {
    // Se crea el toast manualmente con autoHide desactivado
    const toastInstance = toast.create({
      title: `${icon} ${title}`,
      body,
      variant,
      pos,
      autoHide: false,               //controlaremos el tiempo manualmente
      toastClass: `animated-toast ${animation}`,
      // Muestra un botón de cierre visible
      headerClass: 'd-flex justify-content-between align-items-center',
      bodyClass: 'd-flex justify-content-between align-items-center',
      // La API de bootstrap-vue-next ya agrega un botón de cierre
      // si se establece closeButton: true (a partir de v0.7+)
      closeButton: true,
    })

    // ⏳ Cierra el toast manualmente después del tiempo indicado
    // setTimeout(() => toast.remove(toastInstance), duration)
    setTimeout(() => toastInstance.hide(), duration)
  }
  const baseOptions = {
    solid: true,
    toaster: 'b-toaster-top-center',
    appendToast: true,
    noAutoHide: false,
    noCloseButton: false,
    bodyClass: 'custom-toast-body',
    autoHideDelay: 2000
  }
  // --- Toasts específicos con ícono automático ---
  const toastSuccess = (msg, title = 'Éxito', duration = 2000) =>
    createCustomToast({ title, body: msg, variant: 'success', icon: icons.success, duration })

  const toastInfo = (msg, title = 'Información', duration = 2000) =>
    createCustomToast({ title, body: msg, variant: 'info', icon: icons.info, duration })

  const toastWarning = (msg, title = 'Advertencia', duration = 2000) =>
    createCustomToast({ title, body: msg, variant: 'warning', icon: icons.warning, duration })

  const toastError = (msg, title = 'Error', duration = 2000) =>
    createCustomToast({ title, body: msg, variant: 'danger', icon: icons.danger, duration })

  // Toast totalmente personalizado
  const toastCustom = (options = {}) => createCustomToast(options)

    /* Ejemplos de uso: 
    import { useToastAlert } from '@/composables/useToastAlert'
    const { toastSuccess, toastError, toastCustom } = useToastAlert()

    toastSuccess('Guardado correctamente', 'Éxito', 1500)
    toastError('No se pudo conectar al servidor', 'Error crítico', 6000)

    // Ejemplo personalizado
    toastCustom({
    title: '🔔 Aviso especial',
    body: 'Mensaje con animación lateral y duración de 8 s',
    variant: 'primary',
    animation: 'slide-in-right',
    pos: 'bottom-right',
    duration: 8000
    })
    */


  const toastConfirm = (message, title = 'Confirmar acción') => {
    return new Promise((resolve) => {
      let toastRef

      const vnode = h(ConfirmToast, {
        message,
        onConfirm: () => {
          toastRef?.hide()
          resolve(true)
        },
        onCancel: () => {
          toastRef?.hide()
          resolve(false)
        }
      })

      toastRef = toast.create({
        ...baseOptions,
        title: `⚠️ ${title}`,
        noAutoHide: true,
        variant: 'warning',
        body: vnode
      })
    })
  }


  return { toastSuccess, toastError, toastInfo, toastWarning, toastCustom, toastConfirm }
}
