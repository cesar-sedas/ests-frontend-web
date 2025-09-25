<!-- src/components/AppLoading.vue -->
<template>
  <div class="d-flex justify-content-center align-items-center position-fixed top-0 start-0 w-100 h-100"
    style="background: rgba(255,255,255,0.7); z-index: 9999">
    <div class="spinner-border text-primary" role="status">
      <span class="visually-hidden">Cargando...</span>
    </div>
    <span class="ms-3 text-primary fw-bold">{{ mensaje }}</span>
  </div>
</template>

<script setup>
defineProps({
  mensaje: { type: String, default: 'Cerrando sesión...' }
})
</script>