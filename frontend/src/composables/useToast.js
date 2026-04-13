import { ref } from 'vue'

const toasts = ref([])

export function useToast() {
  const showToast = (message, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9)
    // types: info, success, error, progress
    const toast = { id, message, type, visible: false }
    
    toasts.value.push(toast)
    
    // Animate in
    setTimeout(() => {
      const idx = toasts.value.findIndex(t => t.id === id)
      if (idx !== -1) toasts.value[idx].visible = true
    }, 10)

    if (type !== 'progress') {
      setTimeout(() => dismissToast(id), 5000)
    }

    return id
  }

  const dismissToast = (id) => {
    const idx = toasts.value.findIndex(t => t.id === id)
    if (idx !== -1) {
      toasts.value[idx].visible = false // trigger transition
      setTimeout(() => {
        toasts.value = toasts.value.filter(t => t.id !== id)
      }, 300)
    }
  }

  return {
    toasts,
    showToast,
    dismissToast
  }
}
