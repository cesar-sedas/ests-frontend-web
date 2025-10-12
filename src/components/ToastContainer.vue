<template>
  <div class="toast-container position-fixed top-0 start-50 translate-middle-x mt-3 z-3">
    <CustomToast
      v-for="(toast, i) in toasts"
      :key="i"
      v-bind="toast"
      @close="remove(i)"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import CustomToast from './CustomToast.vue'

const toasts = ref([])

function add(toast) {
  toasts.value.push(toast)
}

function remove(index) {
  toasts.value.splice(index, 1)
}

// exportamos funciones globales
defineExpose({ add })
</script>
