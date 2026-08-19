<template>
  <div class="flex flex-col items-center justify-center p-8 text-center">
    <div class="mb-4 text-5xl" aria-hidden="true">
      {{ icon }}
    </div>
    <h2 class="mb-2 text-lg font-semibold text-gray-900">{{ title }}</h2>
    <p class="mb-6 max-w-sm text-sm text-gray-600">{{ message }}</p>
    <div class="flex gap-3">
      <button
        v-if="showRetry"
        type="button"
        class="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        @click="$emit('retry')"
      >
        Reintentar
      </button>
      <button
        type="button"
        class="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        @click="$emit('search-manual')"
      >
        Buscar producto
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ScannerErrorCode } from '@/scanner'

const props = defineProps<{
  errorCode: ScannerErrorCode
}>()

defineEmits<{
  retry: []
  'search-manual': []
}>()

const icon = computed(() => {
  switch (props.errorCode) {
    case 'CAMERA_PERMISSION_DENIED':
      return '🔒'
    case 'CAMERA_NOT_FOUND':
      return '📷'
    case 'CAMERA_START_FAILED':
      return '⚠️'
    case 'SCANNER_NOT_SUPPORTED':
      return '🌐'
    case 'HTTPS_REQUIRED':
      return '🔐'
    default:
      return '❓'
  }
})

const title = computed(() => {
  switch (props.errorCode) {
    case 'CAMERA_PERMISSION_DENIED':
      return 'Permiso de cámara denegado'
    case 'CAMERA_NOT_FOUND':
      return 'No se encontró cámara'
    case 'CAMERA_START_FAILED':
      return 'Error al iniciar cámara'
    case 'SCANNER_NOT_SUPPORTED':
      return 'Escáner no soportado'
    case 'HTTPS_REQUIRED':
      return 'Se requiere HTTPS'
    default:
      return 'Error desconocido'
  }
})

const message = computed(() => {
  switch (props.errorCode) {
    case 'CAMERA_PERMISSION_DENIED':
      return 'Para escanear productos, necesitamos acceso a la cámara. Puede habilitar el permiso en la configuración de su navegador.'
    case 'CAMERA_NOT_FOUND':
      return 'No se detectó una cámara disponible. Verifique que su dispositivo tenga cámara y que no esté en uso por otra aplicación.'
    case 'CAMERA_START_FAILED':
      return 'No se pudo iniciar la cámara. Intente cerrar y volver a abrir el escáner.'
    case 'SCANNER_NOT_SUPPORTED':
      return 'Su navegador no soporta el escáner de códigos de barras. Intente con Chrome, Firefox o Safari.'
    case 'HTTPS_REQUIRED':
      return 'El acceso a la cámara requiere una conexión segura (HTTPS).'
    default:
      return 'Ocurrió un error inesperado. Intente nuevamente.'
  }
})

const showRetry = computed(() => {
  return (
    props.errorCode === 'CAMERA_START_FAILED' ||
    props.errorCode === 'CAMERA_NOT_FOUND'
  )
})
</script>
