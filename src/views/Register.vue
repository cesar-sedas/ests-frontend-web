<!-- src/views/Register.vue -->
<template>
  <div class="container d-flex justify-content-center align-items-center min-vh-100">
    <div class="card shadow p-4" style="width: 100%; max-width: 480px;">
      <h4 class="mb-3 text-center">Crear cuenta</h4>

      <Form @submit="onSubmit" :validation-schema="schema" v-slot="{ errors }">
        <!-- Nombre -->
        <div class="mb-3">
          <label class="form-label">Nombre(s)</label>
          <Field name="first_name" v-model="form.first_name" type="text" class="form-control" :class="{'is-invalid': errors.first_name}" />
          <div class="invalid-feedback">{{ errors.first_name }}</div>
        </div>

        <!-- Apellidos -->
        <div class="mb-3">
          <label class="form-label">Apellidos</label>
          <Field name="last_name" v-model="form.last_name" type="text" class="form-control" :class="{'is-invalid': errors.last_name}" />
          <div class="invalid-feedback">{{ errors.last_name }}</div>
        </div>

        <!-- Email -->
        <div class="mb-3">
          <label class="form-label">Correo electrónico</label>
          <Field name="email" v-model="form.email" type="email" class="form-control" :class="{'is-invalid': errors.email}" />
          <div class="invalid-feedback">{{ errors.email }}</div>
        </div>

        <!-- Contraseña -->
        <div class="mb-3">
          <label class="form-label">Contraseña</label>
          <Field name="password" v-model="form.password" type="password" class="form-control" :class="{'is-invalid': errors.password}" />
          <div class="invalid-feedback">{{ errors.password }}</div>
        </div>

        <!-- Repetir -->
        <div class="mb-3">
          <label class="form-label">Confirmar contraseña</label>
          <Field name="password_confirmation" type="password" class="form-control" :class="{'is-invalid': errors.password_confirmation}" />
          <div class="invalid-feedback">{{ errors.password_confirmation }}</div>
        </div>

        <!-- Centro -->
        <div class="mb-3">
          <label class="form-label">Centro de trabajo</label>
          <Field name="work_center_id" as="select" v-model="form.work_center_id" class="form-select" :class="{'is-invalid': errors.work_center_id}">
            <option value="">Seleccione...</option>
            <option v-for="c in centers" :key="c.id" :value="c.id">{{ c.center_code }} - {{ c.center_name }}</option>
          </Field>
          <div class="invalid-feedback">{{ errors.work_center_id }}</div>
        </div>

        <div class="d-grid">
          <button type="submit" class="btn btn-primary" :disabled="sending">
            <span v-if="sending" class="spinner-border spinner-border-sm me-2"></span>
            Crear cuenta
          </button>
        </div>
        <!-- Enlace para regresar -->
        <div class="text-center mt-3">
        <small>
            ¿Ya tienes cuenta?
            <router-link :to="{ name: 'Login' }" class="text-decoration-none">
            Inicia sesión aquí
            </router-link>
        </small>
        </div>

        <div class="alert alert-success mt-3" v-if="sent">
          <i class="bi bi-check-circle"></i> Solicitud enviada. Revisa tu correo para confirmar.
        </div>
        <div class="alert alert-danger mt-3" v-if="error">
          <i class="bi bi-exclamation-triangle"></i> {{ error }}
        </div>
      </Form>
    </div>
  </div>
</template>

<script setup>
    import { ref, onMounted } from 'vue'
    import { Form, Field } from 'vee-validate'
    import * as yup from 'yup'
    import api from '../axios'

    const centers = ref([])
    const sending = ref(false)
    const sent    = ref(false)
    const error   = ref('')

    const schema = yup.object({
    first_name: yup.string().required('Campo obligatorio'),
    last_name : yup.string().required('Campo obligatorio'),
    email     : yup.string().email('Correo inválido').required('Campo obligatorio'),
    password  : yup.string().min(6, 'Mínimo 6 caracteres').required('Campo obligatorio'),
    password_confirmation: yup.string()
                                .oneOf([yup.ref('password')], 'Las contraseñas no coinciden')
                                .required('Confirma tu contraseña'),
    work_center_id: yup.number().typeError('Selecciona un centro').required('Campo obligatorio')
    })

    const form = ref({
    first_name: '',
    last_name : '',
    email     : '',
    password  : '',
    work_center_id: ''
    })

    onMounted(async () => {
        const { data } = await api.get('/workcenters')   
        centers.value = data.data ?? data
        })
        async function onSubmit(values) {
        sending.value = true
        error.value   = ''          // limpiamos mensaje anterior
        try {
            await api.post('/auth/register', values)
            sent.value = true
        } catch (e) {
            // 👇 extraemos todos los errores del response
            const errs = e.response?.data?.errors
            if (errs) {
            // mostramos el primer mensaje de cada campo
            error.value = Object.values(errs).flat().join(' · ')
            } else {
            error.value = e.response?.data?.message || 'Error al registrar, verifica que tus datos sean correctos y no hayan sido registrados anteriormente'
            }
        } finally {
            sending.value = false
        }

    }
</script>