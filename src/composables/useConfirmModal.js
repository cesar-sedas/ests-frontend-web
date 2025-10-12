import { ref, nextTick } from 'vue'

// 1 única ref para toda la app
const show    = ref(false)
const resolve = ref(null)
const title   = ref('')
const body    = ref('')

export function useConfirmModal() {
  function open(t = 'Confirmar', b = '¿Está seguro?') {
    title.value = t
    body.value  = b
    show.value  = true
    return new Promise((res) => { resolve.value = res })
  }

  function close(answer) {
    show.value = false
    nextTick(() => resolve.value(answer))
  }

  return { show, title, body, open, close }
}