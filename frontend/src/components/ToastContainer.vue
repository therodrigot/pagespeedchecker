<script setup>
import { useToast } from '../composables/useToast'
const { toasts } = useToast()
</script>

<template>
  <div class="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
    <div 
      v-for="toast in toasts" 
      :key="toast.id"
      class="px-5 py-3.5 rounded-xl border bg-slate-900/90 text-sm font-medium transition-all duration-300 transform flex items-center gap-3 shadow-[0_8px_30px_rgb(0,0,0,0.3)] backdrop-blur-md max-w-sm pointer-events-auto"
      :class="[
        toast.visible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0',
        toast.type === 'success' ? 'border-emerald-500/50 text-emerald-400' : '',
        toast.type === 'error' ? 'border-red-500/50 text-red-100' : '',
        toast.type === 'progress' || toast.type === 'info' ? 'border-blue-500/50 text-blue-100' : ''
      ]"
    >
      <span v-if="toast.type === 'progress'" class="animate-spin inline-block origin-center w-4 h-4 rounded-full border-2 border-slate-600 border-t-blue-500 shrink-0"></span>
      <span v-else-if="toast.type === 'success'" class="text-emerald-400 shrink-0">✅</span>
      <span v-else-if="toast.type === 'error'" class="text-red-400 shrink-0">❌</span>
      <span v-else class="text-blue-400 shrink-0">ℹ️</span>

      <span class="text-slate-200 leading-tight">{{ toast.message }}</span>
    </div>
  </div>
</template>
