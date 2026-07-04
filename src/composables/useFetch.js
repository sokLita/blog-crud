import { ref, onUnmounted } from 'vue'

/**
 * Composable that wraps an async fetch with reactive loading/error/data states
 * and automatic AbortController management.
 *
 * @param {Function} fetcher - async function that performs the request
 * @param {Object} options
 * @param {boolean} options.immediate - if true, calls fetcher immediately
 * @returns {{ data, error, loading, execute, abort }}
 */
export function useFetch(fetcher, { immediate = false } = {}) {
  const data = ref(null)
  const error = ref(null)
  const loading = ref(false)

  let controller = null

  async function execute(...args) {
    controller?.abort()
    controller = new AbortController()
    const { signal } = controller

    loading.value = true
    error.value = null

    try {
      const result = await fetcher({ signal, args })
      data.value = result
      return result
    } catch (err) {
      if (err?.name !== 'CanceledError' && err?.code !== 'ERR_CANCELED') {
        error.value = err.friendlyMessage || err.message || 'An error occurred'
      }
      throw err
    } finally {
      loading.value = false
    }
  }

  onUnmounted(() => controller?.abort())

  if (immediate) execute()

  return { data, error, loading, execute, abort: () => controller?.abort() }
}