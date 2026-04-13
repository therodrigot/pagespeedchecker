<script setup>
import { ref } from 'vue'

const emit = defineEmits(['urlAdded'])
const isFormOpen = ref(false)
const isSubmitting = ref(false)

const url = ref('')
const frequency = ref('daily')

const toggleForm = () => {
  isFormOpen.value = !isFormOpen.value
}

const submitForm = async () => {
  isSubmitting.value = true
  try {
    const res = await fetch('api/urls.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: url.value, frequency: frequency.value })
    })
    const data = await res.json()
    
    if (data.success) {
      url.value = ''
      frequency.value = 'daily'
      isFormOpen.value = false
      emit('urlAdded', data)
    } else {
      throw new Error(data.error || 'Erro ao adicionar URL')
    }
  } catch (err) {
    alert(err.message)
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <section class="bg-slate-800/70 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-[0_4px_30px_rgba(0,0,0,0.1)] mb-8 transition-all duration-300">
    <div class="flex justify-between items-center">
      <h2 class="text-xl font-semibold mb-0">Adicionar URL</h2>
      <button 
        @click="toggleForm"
        class="inline-block px-6 py-3 rounded-lg font-semibold text-sm cursor-pointer transition-all duration-200 shadow-[0_4px_14px_0_rgba(59,130,246,0.39)] hover:-translate-y-0.5"
        :class="isFormOpen ? 'border border-white/10 bg-transparent text-white shadow-none hover:bg-white/5' : 'border-none bg-blue-500 text-white hover:bg-blue-600'"
      >
        {{ isFormOpen ? '- Cancelar' : '+ Adicionar URL' }}
      </button>
    </div>

    <div v-show="isFormOpen" class="mt-8 transition-opacity duration-300">
      <form @submit.prevent="submitForm">
        <div class="mb-4">
          <label for="url" class="block mb-2 text-sm text-slate-400">Website URL</label>
          <input 
            type="url" 
            id="url" 
            v-model="url" 
            placeholder="https://example.com" 
            required 
            class="w-full px-4 py-3 rounded-lg border border-white/10 bg-slate-900/60 text-slate-50 font-sans outline-none transition-colors duration-200 focus:border-blue-500"
          >
        </div>
        <div class="mb-4">
          <label for="frequency" class="block mb-2 text-sm text-slate-400">Frequência de verificação</label>
          <select 
            id="frequency" 
            v-model="frequency" 
            class="w-full px-4 py-3 rounded-lg border border-white/10 bg-slate-900/60 text-slate-50 font-sans outline-none transition-colors duration-200 focus:border-blue-500"
          >
            <option value="daily">Diário</option>
            <option value="weekly">Semanal</option>
          </select>
        </div>
        <button 
          type="submit" 
          :disabled="isSubmitting"
          class="inline-block px-6 py-3 rounded-lg font-semibold text-sm cursor-pointer transition-all duration-200 border-none bg-emerald-500 text-white w-full mt-4 hover:bg-emerald-600 disabled:opacity-50"
        >
          {{ isSubmitting ? 'Adicionando...' : 'Iniciar monitoramento' }}
        </button>
      </form>
    </div>
  </section>
</template>
