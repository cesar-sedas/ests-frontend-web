<template>
  <!-- Icono + botón que abre el modal -->
  <div class="position-relative">
    <img
      src="../assets/user-icon.png"
      alt="Usuario"
      height="32"
      class="rounded-circle"
      style="cursor: pointer"
      @click="open = true"
      title="Editar mis datos"
    />
    <small
      class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-info"
      style="cursor: pointer"
      @click="open = true"
    >
      ✏
    </small>
  </div>

  <!-- Modal -->
  <Teleport to="body">
    <div v-if="open" class="modal fade show d-block" tabindex="-1">
      <div class="modal-dialog modal-sm">
        <div class="modal-content">
          <Form @submit="onSubmit" :validation-schema="schema" v-slot="{ errors }">
            <div class="modal-header">
              <h6 class="modal-title">Mis datos</h6>
              <button type="button" class="btn-close" @click="close"></button>
            </div>
            <div class="modal-body">
              <!-- Nombres -->
              <div class="mb-2">
                <label class="form-label">Nombres</label>
                <Field
                  v-model="form.first_name"
                  name="first_name"
                  type="text"
                  class="form-control"
                  :class="{ 'is-invalid': errors.first_name }"
                />
                <div class="invalid-feedback">{{ errors.first_name }}</div>
              </div>

              <!-- Apellidos -->
              <div class="mb-2">
                <label class="form-label">Apellidos</label>
                <Field
                  v-model="form.last_name"
                  name="last_name"
                  type="text"
                  class="form-control"
                  :class="{ 'is-invalid': errors.last_name }"
                />
                <div class="invalid-feedback">{{ errors.last_name }}</div>
              </div>

              <!-- Password -->
              <div class="mb-2">
                <label class="form-label">Nueva contraseña</label>
                <Field
                  v-model="form.password"
                  name="password"
                  type="password"
                  class="form-control"
                  :class="{ 'is-invalid': errors.password }"
                />
                <div class="invalid-feedback">{{ errors.password }}</div>
              </div>

              <!-- Confirmación -->
              <div class="mb-2">
                <label class="form-label">Confirmar contraseña</label>
                <Field
                  v-model="form.password_confirmation"
                  name="password_confirmation"
                  type="password"
                  class="form-control"
                  :class="{ 'is-invalid': errors.password_confirmation }"
                />
                <div class="invalid-feedback">{{ errors.password_confirmation }}</div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" @click="close">Cancelar</button>
              <button type="submit" class="btn btn-primary" :disabled="saving">
                <span v-if="saving" class="spinner-border spinner-border-sm me-1"></span>
                Guardar
              </button>
            </div>
          </Form>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { Form, Field } from 'vee-validate'
import * as yup from 'yup'
import { useAuthStore } from '../stores/auth'
import api from '../axios'
import { useToastAlert } from '../composables/useToastAlert'

const { toastSuccess, toastError } = useToastAlert()

const auth = useAuthStore()
const open = ref(false)
const saving = ref(false)

const schema = yup.object({
  first_name: yup.string().required('Campo obligatorio'),
  last_name: yup.string().required('Campo obligatorio'),
  password: yup.string().min(6, 'Mínimo 6 caracteres'),
  password_confirmation: yup
    .string()
    .oneOf([yup.ref('password')], 'Las contraseñas no coinciden')
})

const form = reactive({
  first_name: auth.user.first_name,
  last_name: auth.user.last_name,
  password: '',
  password_confirmation: ''
})

function close() {
  open.value = false
  // reset password fields
  form.password = ''
  form.password_confirmation = ''
}

async function onSubmit() {
  saving.value = true
  try {
    const payload = {
      first_name: form.first_name,
      last_name: form.last_name,
      ...(form.password && { password: form.password, password_confirmation: form.password_confirmation })
    }
    const { data } = await api.patch(`/users/${auth.user.id}`, payload)
    // actualiza store y rol activo
    auth.user.first_name = data.first_name
    auth.user.last_name = data.last_name
    close()
    toastSuccess('Datos actualizados correctamente')
  } catch (e) {
    // alert(e.response?.data?.message || 'Error al guardar')
    toastError(e.response?.data?.message || 'Error al guardar')
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.modal.show {
  background: rgba(0, 0, 0, 0.4);
}
</style>