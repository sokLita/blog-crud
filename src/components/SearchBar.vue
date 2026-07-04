<script setup>
import { ref } from 'vue'

const emit = defineEmits(['search'])
const term = ref('')

let debounceTimer = null
const DEBOUNCE_MS = 300

function onInput() {
  // Cancel the previous scheduled emit; only the latest keystroke wins
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    emit('search', term.value.trim())
  }, DEBOUNCE_MS)
}
</script>

<template>
  <input
    v-model="term"
    type="search"
    placeholder="Search posts by title…"
    @input="onInput"
  />
</template>
