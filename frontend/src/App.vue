<script setup>
import { ref, onMounted } from 'vue'
import AddUrlForm from './components/AddUrlForm.vue'
import UrlTable from './components/UrlTable.vue'
import ChartModal from './components/ChartModal.vue'
import ToastContainer from './components/ToastContainer.vue'

const urls = ref([])
const loading = ref(true)
const selectedChartUrl = ref(null)

const loadUrls = async () => {
  loading.value = true
  try {
    const res = await fetch('api/urls.php')
    urls.value = await res.json()
  } catch (err) {
    console.error('Failed to load urls', err)
  } finally {
    loading.value = false
  }
}

const openHistory = (urlObj) => {
  selectedChartUrl.value = urlObj
}

onMounted(() => {
  loadUrls()
})
</script>

<template>
  <header class="max-w-[1440px] mx-auto px-8 py-8">
      <h1 class="text-2xl font-bold tracking-tight">
        <span class="mr-2">🚀</span> PageSpeed <span class="text-blue-500">Tracker</span>
      </h1>
  </header>

  <main class="max-w-[1440px] mx-auto px-4">
    <AddUrlForm @url-added="loadUrls" />
    <UrlTable :urls="urls" :loading="loading" @reload="loadUrls" @view-history="openHistory" />
  </main>

  <ChartModal :url="selectedChartUrl" @close="selectedChartUrl = null" />
  <ToastContainer />
</template>
