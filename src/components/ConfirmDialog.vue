<script setup>
import { BModal, BButton } from 'bootstrap-vue-next'
import { useConfirmModal } from '../composables/useConfirmModal'

const { show, title, body, close } = useConfirmModal()
</script>

<template>
  <BModal
    v-model="show"
    size="sm"
    centered
    header-class="p-2 bg-warning text-dark fw-bold d-flex align-items-center"
    footer-class="border-top-0"
    :hide-header-close="false"
  >
    <!-- encabezado personalizado -->
    <template #header>
      <div class="w-100 d-flex align-items-center">
        <span class="me-2">🔔</span>
        <span>{{ title }}</span>
      </div>
    </template>

    <p class="mb-0">{{ body }}</p>

    <template #footer>
      <BButton size="sm" variant="secondary" @click="close(false)">No</BButton>
      <BButton size="sm" variant="primary" @click="close(true)">Sí</BButton>
    </template>
  </BModal>
</template>