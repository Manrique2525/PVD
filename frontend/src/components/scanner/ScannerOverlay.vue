<template>
  <div class="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
    <div
      class="border-2 border-white/70 rounded-lg"
      :class="scanning ? 'animate-pulse border-green-400' : ''"
      :style="{ width: '250px', height: '150px' }"
    >
      <div
        v-if="scanning"
        class="scan-line absolute left-0 h-0.5 w-full bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.6)]"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ scanning: boolean }>()
</script>

<style scoped>
.scan-line {
  animation: scan-sweep 2s ease-in-out infinite;
}

@keyframes scan-sweep {
  0%,
  100% {
    top: 0;
  }
  50% {
    top: calc(100% - 2px);
  }
}
</style>
