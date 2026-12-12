<script setup lang="ts">
import { ChevronDown, SlidersHorizontal, X, CalendarDays, Calendar1 } from '@lucide/vue'
import type { FilterKey, Filters } from '~/utils/events'

defineProps<{ daily: boolean }>()
const emit = defineEmits<{ switchView: [day: boolean] }>()
const filters = defineModel<Filters>({ required: true })
const { t } = useI18n()
const primary = ['types', 'venue', 'time', 'languages'] as const
const open = ref<FilterKey | null>(null)
const toolbar = useTemplateRef('toolbar')
const editing = ref<Filters | null>(null)

function openMore() {
  open.value = null
  editing.value = structuredClone(toRaw(filters.value))
}
function commit() {
  if (editing.value) filters.value = editing.value
  editing.value = null
}
function outside(event: Event) {
  if (!toolbar.value?.contains(event.target as Node)) open.value = null
}
onMounted(() => {
  document.addEventListener('pointerdown', outside)
  document.addEventListener('focusin', outside)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', outside)
  document.removeEventListener('focusin', outside)
})

const chips = computed(() => {
  const current = filters.value
  const items = filterKeys.flatMap(key => current[key].map(value => ({
    label: t(key + '.' + value),
    remove: () => { current[key] = current[key].filter(v => v !== value) },
  })))
  if (current.free) items.push({ label: t('free'), remove: () => { current.free = false } })
  if (current.min !== '' || current.max !== '') {
    items.push({
      label: (current.min || 0) + ' – ' + (current.max === '' ? '∞' : current.max) + ' NOK',
      remove: () => { current.min = ''; current.max = '' },
    })
  }
  return items
})
</script>

<template>
  <div ref="toolbar" class="filter-row" @keydown.esc="open = null">
    <div v-for="field in primary" :key="field" class="filter" :class="'filter-' + field">
      <button class="outline" :aria-expanded="open === field" :class="{ chosen: filters[field].length }"
              @click="open = open === field ? null : field">
        {{ $t('fields.' + field) }} <ChevronDown :size="16" />
      </button>
      <div v-if="open === field" class="dropdown">
        <FilterList v-model="filters" :field="field" />
        <button class="link" @click="open = null">{{ $t('done') }}</button>
      </div>
    </div>
    <label class="free-check"><input v-model="filters.free" type="checkbox" @change="open = null; filters.min = ''; filters.max = ''"> {{ $t('free') }}</label>
    <button class="outline more" @click="openMore">
      <SlidersHorizontal :size="16" />
      <span class="wide-label">{{ $t('more') }}</span><span class="small-label">{{ $t('filters') }}</span>
    </button>
    <div class="switch" @click="open = null">
      <button :aria-pressed="!daily" @click="emit('switchView', false)"><CalendarDays :size="17" /> {{ $t('week') }}</button>
      <button :aria-pressed="daily" @click="emit('switchView', true)"><Calendar1 :size="17" /> {{ $t('day') }}</button>
    </div>
  </div>
  <div v-if="chips.length" class="chips">
    <button v-for="(chip, i) in chips" :key="i" :aria-label="$t('remove') + ' ' + chip.label" @click="chip.remove">
      {{ chip.label }} <X :size="14" />
    </button>
    <button class="link" @click="filters = emptyFilters()">{{ $t('clear') }}</button>
  </div>
  <AgendaDialog v-if="editing" class="all-filters" :label="$t('filters')" @close="editing = null">
    <h2>{{ $t('filters') }}</h2>
    <form @submit.prevent="commit">
      <div class="filter-scroll">
        <fieldset class="prices">
          <legend>{{ $t('price') }} (NOK)</legend>
          <label><input v-model="editing.free" type="checkbox" @change="editing.min = ''; editing.max = ''"> {{ $t('free') }}</label>
          <input v-model="editing.min" :aria-label="$t('min')" :placeholder="$t('min')" type="number" min="0" :disabled="editing.free">
          <input v-model="editing.max" :aria-label="$t('max')" :placeholder="$t('max')" type="number" :min="editing.min || 0" :disabled="editing.free">
        </fieldset>
        <FilterList v-for="field in filterKeys" :key="field" v-model="editing" :field="field" />
      </div>
      <div class="dialog-actions">
        <button class="link" type="button" @click="editing = { ...emptyFilters(), search: editing.search }">{{ $t('clear') }}</button>
        <button class="action">{{ $t('apply') }}</button>
      </div>
    </form>
  </AgendaDialog>
</template>
