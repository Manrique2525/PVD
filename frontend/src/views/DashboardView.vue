<template>
  <div>
    <h1 class="text-2xl font-semibold text-gray-900">Dashboard</h1>
    <p class="mt-2 text-sm text-gray-700">Bienvenido, {{ auth.user?.name }}</p>
    
    <div class="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h3 class="text-sm font-medium text-gray-500">Ventas del día</h3>
        <p class="mt-2 text-3xl font-bold text-gray-900">$0.00</p>
      </div>
      <div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h3 class="text-sm font-medium text-gray-500">Productos en inventario</h3>
        <p class="mt-2 text-3xl font-bold text-gray-900">0</p>
      </div>
      <div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h3 class="text-sm font-medium text-gray-500">Estado de conexión</h3>
        <p class="mt-2 text-3xl font-bold" :class="connectionStatus === 'online' ? 'text-green-600' : 'text-red-600'">
          {{ connectionStatus }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import { useConnectivity } from '@/composables/useConnectivity'

const auth = useAuthStore()
const { status: connectionStatus } = useConnectivity()
</script>
