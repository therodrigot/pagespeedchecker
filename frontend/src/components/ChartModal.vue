<script setup>
import { ref, watch, onMounted, onUnmounted, nextTick } from 'vue'
import Chart from 'chart.js/auto'

const props = defineProps({
  url: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['close'])

const currentStrategy = ref('desktop')
const chartCanvas = ref(null)
let chartInstance = null

const fetchAndRenderChart = async () => {
  if (!props.url) return

  try {
    const res = await fetch(`api/results.php?url_id=${props.url.id}`)
    const allResults = await res.json()

    const results = allResults.filter(r => r.strategy === currentStrategy.value)

    const labels = results.map(r => {
      const d = new Date(r.checked_at.replace(/-/g, '/'))
      return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
    })

    const datasets = [
      {
        label: 'Performance',
        data: results.map(r => r.performance_score),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true
      },
      {
        label: 'Accessibility',
        data: results.map(r => r.accessibility_score),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.0)',
        tension: 0.4,
        fill: false
      },
      {
        label: 'Best Practices',
        data: results.map(r => r.best_practices_score),
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.0)',
        tension: 0.4,
        fill: false
      },
      {
        label: 'SEO',
        data: results.map(r => r.seo_score),
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.0)',
        tension: 0.4,
        fill: false
      }
    ]

    if (chartInstance) {
      chartInstance.destroy()
    }

    chartInstance = new Chart(chartCanvas.value, {
      type: 'line',
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: { min: 0, max: 100, grid: { color: 'rgba(255, 255, 255, 0.05)' } },
          x: { grid: { color: 'rgba(255, 255, 255, 0.05)' } }
        },
        plugins: { legend: { position: 'bottom' } }
      }
    })

  } catch (err) {
    console.error('Error fetching chart data', err)
  }
}

watch(() => props.url, (newUrl) => {
  if (newUrl) {
    currentStrategy.value = 'desktop'
    nextTick(() => {
      fetchAndRenderChart()
    })
  }
})

watch(currentStrategy, () => {
  fetchAndRenderChart()
})

onUnmounted(() => {
  if (chartInstance) chartInstance.destroy()
})

Chart.defaults.color = '#94a3b8'
Chart.defaults.font.family = "'Montserrat', sans-serif"

</script>

<template>
  <div
    class="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex justify-center items-center z-50 transition-opacity duration-300"
    :class="props.url ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'"
    @click="$emit('close')"
  >
    <div
      class="bg-slate-800/70 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-[0_4px_30px_rgba(0,0,0,0.1)] w-[90%] max-w-3xl relative transition-transform duration-300"
      :class="props.url ? 'scale-100' : 'scale-90'"
      @click.stop
    >
      <button
        @click="$emit('close')"
        class="absolute top-4 right-6 bg-transparent border-none text-slate-400 text-3xl cursor-pointer transition-colors duration-200 hover:text-white"
      >&times;</button>

      <div>
        <h2 class="text-xl font-semibold">Histórico</h2>
        <h3 class="text-sm font-medium mb-6">{{ props.url?.url }}</h3>
      </div>

      <div class="flex gap-4 mb-8 mt-4">
        <button
          @click="currentStrategy = 'desktop'"
          :class="currentStrategy === 'desktop' ? 'bg-blue-500 text-white border-blue-500' : 'bg-transparent text-slate-400 border-white/10 hover:border-slate-400'"
          class="border px-6 py-2 rounded-full cursor-pointer font-medium transition-all duration-200"
        >
          Desktop
        </button>
        <button
          @click="currentStrategy = 'mobile'"
          :class="currentStrategy === 'mobile' ? 'bg-blue-500 text-white border-blue-500' : 'bg-transparent text-slate-400 border-white/10 hover:border-slate-400'"
          class="border px-6 py-2 rounded-full cursor-pointer font-medium transition-all duration-200"
        >
          Mobile
        </button>
      </div>

      <div class="relative h-[400px] w-full">
        <canvas ref="chartCanvas"></canvas>
      </div>
    </div>
  </div>
</template>
