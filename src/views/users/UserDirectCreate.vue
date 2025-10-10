<template>
  <div>
    <h4>Registrar usuario (directo)</h4>

    <Form @submit="onSubmit" :validation-schema="schema" v-slot="{ errors }">
      <!-- mismos campos que Register.vue -->
      <div class="row">
        <div class="col-md-6">
          <div class="mb-3">
            <label>Nombre(s)</label>
            <Field name="first_name" v-model="form.first_name" class="form-control" :class="{'is-invalid': errors.first_name}" />
            <div class="invalid-feedback">{{ errors.first_name }}</div>
          </div>
        </div>
        <div class="col-md-6">
          <div class="mb-3">
            <label>Apellidos</label>
            <Field name="last_name" v-model="form.last_name" class="form-control" :class="{'is-invalid': errors.last_name}" />
            <div class="invalid-feedback">{{ errors.last_name }}</div>
          </div>
        </div>
      </div>

      <div class="mb-3">
        <label>Correo</label>
        <Field name="email" v-model="form.email" type="email" class="form-control" :class="{'is-invalid': errors.email}" />
        <div class="invalid-feedback">{{ errors.email }}</div>
      </div>

      <div class="row">
        <div class="col-md-6">
          <div class="mb-3">
            <label>Contraseña</label>
            <Field name="password" v-model="form.password" type="password" class="form-control" :class="{'is-invalid': errors.password}" />
            <div class="invalid-feedback">{{ errors.password }}</div>
          </div>
        </div>
        <div class="col-md-6">
          <div class="mb-3">
            <label>Confirmar contraseña</label>
            <Field name="password_confirmation" type="password" class="form-control" :class="{'is-invalid': errors.password_confirmation}" />
            <div class="invalid-feedback">{{ errors.password_confirmation }}</div>
          </div>
        </div>
      </div>

      <div class="mb-3">
        <label>Centro de trabajo</label>
        <Field name="work_center_id" as="select" v-model="form.work_center_id" class="form-select" :class="{'is-invalid': errors.work_center_id}">
          <option value="">Seleccione...</option>
          <option v-for="c in centers" :key="c.id" :value="c.id">{{ c.center_code }} - {{ c.center_name }}</option>
        </Field>
        <div class="invalid-feedback">{{ errors.work_center_id }}</div>
      </div>

      <div class="mb-3">
        <label>Rol a asignar</label>
        <Field name="role_id" as="select" v-model="form.role_id" class="form-select" :class="{'is-invalid': errors.role_id}">
          <option value="">Seleccione...</option>
          <option v-for="r in roles" :key="r.id" :value="r.id">{{ r.role_name }}</option>
        </Field>
        <div class="invalid-feedback">{{ errors.role_id }}</div>
      </div>

      <button type="submit" class="btn btn-primary" :disabled="sending">
        <span v-if="sending" class="spinner-border spinner-border-sm me-2"></span>
        Crear y activar usuario
      </button>

      <div class="alert alert-success mt-3" v-if="sent">
        Usuario creado y activado. Se le ha enviado su contraseña al correo.
      </div>
      <div class="alert alert-danger mt-3" v-if="error">
        {{ error }}
      </div>
    </Form>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Form, Field } from 'vee-validate'
import * as yup from 'yup'
import api from '../../axios'
import { useConfirmModal } from '../../composables/useConfirmModal'

const confirm = useConfirmModal()

const centers = ref([])
const roles   = ref([])
const sending = ref(false)
const sent    = ref(false)
const error   = ref('')

const schema = yup.object({
  first_name: yup.string().required(),
  last_name : yup.string().required(),
  email     : yup.string().email().required(),
  password  : yup.string().min(6).required(),
  password_confirmation: yup.string().oneOf([yup.ref('password')], 'No coincide').required(),
  work_center_id: yup.number().required(),
  role_id      : yup.number().required()
})

const form = ref({
  first_name: '', last_name: '', email: '', password: '',
  work_center_id: '', role_id: ''
})

onMounted(async () => {
  const [{ data: c }, { data: r }] = await Promise.all([
    api.get('/workcenters'),
    api.get('/roles/active')
  ])
  centers.value = c.data ?? c
  roles.value   = r.data ?? r
})

async function onSubmit(values) {
  sending.value = true
  error.value   = ''
  try {
    await api.post('/users/direct-create', values)
    sent.value = true
    setTimeout(() => sent.value = false, 4000)
  } catch (e) {
    const errs = e.response?.data?.message
    error.value = errs ? Object.values(errs).flat().join(' · ') : 'Error al crear'
  } finally {
    sending.value = false
  }
}

</script>