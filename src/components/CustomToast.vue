<template>
  <Transition name="toast-fade">
    <div
      v-if="visible"
      class="custom-toast shadow-lg border-0 rounded-3 d-flex align-items-start"
      :class="variantClass"
    >
      <div class="me-2 fs-4">{{ icon }}</div>
      <div class="flex-fill">
        <strong>{{ title }}</strong>
        <div class="small">{{ body }}</div>
        <div class="progress mt-2" v-if="showProgress">
          <div
            class="progress-bar"
            :style="{ width: progressWidth + '%' }"
          ></div>
        </div>
      </div>
      <button
        type="button"
        class="btn btn-sm btn-light ms-3"
        @click="close"
      >
        ✖
      </button>
    </div>
  </Transition>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  title: String,
  body: String,
  icon: String,
  variant: { type: String, default: 'info' },
  duration: { type: Number, default: 3000 },
  showProgress: { type: Boolean, default: true }
})

const visible = ref(true)
const progressWidth = ref(100)
let interval

const variantClass = computed(() => ({
  'bg-success text-white': props.variant === 'success',
  'bg-danger text-white': props.variant === 'danger',
  'bg-warning text-dark': props.variant === 'warning',
  'bg-info text-white': props.variant === 'info',
  'bg-primary text-white': props.variant === 'primary'
}))

onMounted(() => {
  const step = 100 / (props.duration / 100)
  interval = setInterval(() => {
    progressWidth.value -= step
    if (progressWidth.value <= 0) close()
  }, 100)
})

onUnmounted(() => clearInterval(interval))

function close() {
  visible.value = false
  clearInterval(interval)
}
</script>

<style scoped>
.custom-toast {
  padding: 1rem 1.25rem;
  min-width: 280px;
  max-width: 350px;
  margin: 0.5rem auto;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  position: relative;
}

.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: all 0.4s ease;
}
.toast-fade-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}
.toast-fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

.progress {
  height: 3px;
  background-color: rgba(255, 255, 255, 0.3);
}
.progress-bar {
  background-color: rgba(255, 255, 255, 0.8);
  transition: width 0.1s linear;
}
</style>
