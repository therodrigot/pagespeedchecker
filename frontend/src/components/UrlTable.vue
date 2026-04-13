<script setup>
import { ref, computed } from 'vue'
import { useToast } from '../composables/useToast'

const props = defineProps({
  urls: {
    type: Array,
    required: true
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['reload', 'viewHistory'])
const { showToast, dismissToast } = useToast()

const activeChecks = ref(new Set())

const renderScore = (score) => {
  if (score === null || score === undefined) {
    return { text: '-', class: 'text-slate-400 bg-slate-400/10' }
  }
  let styleClass = 'text-red-500 bg-red-500/10'
  if (score >= 90) styleClass = 'text-emerald-500 bg-emerald-500/10'
  else if (score >= 50) styleClass = 'text-amber-500 bg-amber-500/10'
  return { text: Math.round(score), class: styleClass }
}

const deleteUrl = async (id) => {
  if (!confirm('Tem certeza que deseja apagar essa URL?')) return
  try {
    const res = await fetch('api/urls.php', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    })
    const data = await res.json()
    if (data.success) {
      emit('reload')
    } else {
      throw new Error('Falha ao apagar')
    }
  } catch (err) {
    alert(err.message)
  }
}

const checkUrlNow = async (id) => {
  activeChecks.value.add(id)
  let activeToast = showToast('Checando Desktop... isso leva quase ~60s', 'progress')

  const removeToast = (t) => {
    if (t) dismissToast(t)
  }

  try {
    let res = await fetch('api/check.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, strategy: 'desktop' })
    })
    let data = await res.json()
    if (!data.success) throw new Error(data.error || 'Falha no Desktop')

    removeToast(activeToast)
    activeToast = showToast('Desktop concluído. Checando Mobile...', 'progress')

    res = await fetch('api/check.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, strategy: 'mobile' })
    })
    data = await res.json()
    if (!data.success) throw new Error(data.error || 'Falha no Mobile')

    removeToast(activeToast)
    showToast('As pontuações foram atualizadas!', 'success')
    emit('reload')
  } catch (err) {
    removeToast(activeToast)
    showToast('Erro: ' + err.message, 'error')
  } finally {
    activeChecks.value.delete(id)
  }
}

const getLatest = (u) => {
  return u.latest_desktop || u.latest_mobile || {}
}
</script>

<template>
  <section>
    <div class="bg-slate-800/70 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-[0_4px_30px_rgba(0,0,0,0.1)] mb-8 transition-all duration-300">
      <h2 class="text-xl font-semibold mb-6">Tracked Websites</h2>
      <div class="overflow-x-auto">
        <table class="w-full border-collapse text-[0.95rem]">
          <thead>
            <tr>
              <th class="p-4 text-left border-b border-white/10 text-slate-400 font-medium">URL</th>
              <th class="p-4 text-left border-b border-white/10 text-slate-400 font-medium">Frequência</th>
              <th class="p-4 text-left border-b border-white/10 text-slate-400 font-medium"><span title="Performance">Perf</span></th>
              <th class="p-4 text-left border-b border-white/10 text-slate-400 font-medium"><span title="Accessibility">Acc</span></th>
              <th class="p-4 text-left border-b border-white/10 text-slate-400 font-medium"><span title="Best Practices">BP</span></th>
              <th class="p-4 text-left border-b border-white/10 text-slate-400 font-medium"><span title="SEO">SEO</span></th>
              <th class="p-4 text-left border-b border-white/10 text-slate-400 font-medium">Última</th>
              <th class="p-4 text-left border-b border-white/10 text-slate-400 font-medium">Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="8" class="text-center p-4">Carregando dados...</td>
            </tr>
            <tr v-else-if="urls.length === 0">
              <td colspan="8" class="text-center p-4">Nenhuma URL rastreada ainda.</td>
            </tr>
            <tr
              v-for="u in urls"
              :key="u.id"
              class="transition-colors duration-200 border-b border-white/10 last:border-0 hover:bg-white/5 text-sm"
            >
              <td class="p-4 whitespace-nowrap text-ellipsis" :title="u.url">{{ u.url }}</td>
              <td class="p-4 capitalize">{{ u.frequency }}</td>

              <!-- Perf -->
              <td class="p-4">
                <span class="inline-block px-2.5 py-1 rounded-full font-semibold" :class="renderScore(getLatest(u).performance_score).class">
                  {{ renderScore(getLatest(u).performance_score).text }}
                </span>
              </td>
              <!-- Acc -->
              <td class="p-4">
                <span class="inline-block px-2.5 py-1 rounded-full font-semibold" :class="renderScore(getLatest(u).accessibility_score).class">
                  {{ renderScore(getLatest(u).accessibility_score).text }}
                </span>
              </td>
              <!-- BP -->
              <td class="p-4">
                <span class="inline-block px-2.5 py-1 rounded-full font-semibold" :class="renderScore(getLatest(u).best_practices_score).class">
                  {{ renderScore(getLatest(u).best_practices_score).text }}
                </span>
              </td>
              <!-- SEO -->
              <td class="p-4">
                <span class="inline-block px-2.5 py-1 rounded-full font-semibold" :class="renderScore(getLatest(u).seo_score).class">
                  {{ renderScore(getLatest(u).seo_score).text }}
                </span>
              </td>

              <td class="p-4 text-xs">{{ u.last_checked ? new Date(u.last_checked).toLocaleString('pt-BR') : 'Nunca' }}</td>
              <td class="p-4">
                <div class="flex items-center gap-2">
                  <button
                    @click="checkUrlNow(u.id)"
                    :disabled="activeChecks.has(u.id)"
                    class="px-3 py-1.5 bg-blue-500/10 text-blue-400 font-medium text-xs rounded-md border border-blue-500/20 hover:bg-blue-500 hover:text-white hover:border-blue-500 transition-all duration-300 shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                    title="Check Now"
                  >
                    <span>🔄</span> Checar agora
                  </button>
                  <button
                    @click="$emit('viewHistory', u)"
                    :disabled="activeChecks.has(u.id)"
                    class="px-3 py-1.5 bg-indigo-500/10 text-indigo-400 font-medium text-xs rounded-md border border-indigo-500/20 hover:bg-indigo-500 hover:text-white hover:border-indigo-500 transition-all duration-300 shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                    title="View History"
                  >
                    <span>📊</span> Histórico
                  </button>
                  <button
                    @click="deleteUrl(u.id)"
                    :disabled="activeChecks.has(u.id)"
                    class="px-3 py-1.5 bg-red-500/10 text-red-500 font-medium text-xs rounded-md border border-red-500/20 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all duration-300 shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                    title="Delete"
                  >
                    <span>🗑️</span> Apagar
                  </button>
                  <div v-if="activeChecks.has(u.id)" class="w-4 h-4 rounded-full border-2 border-slate-600 border-t-emerald-500 animate-spin ml-2 flex-shrink-0"></div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>
