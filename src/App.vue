<script setup>
    import { BOrchestrator } from 'bootstrap-vue-next'
    import ConfirmDialog from '../src/components/ConfirmDialog.vue';
</script>
<template>
    <router-view />
    <BOrchestrator />
    <ConfirmDialog />
</template>