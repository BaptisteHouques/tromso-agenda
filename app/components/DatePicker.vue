<script setup lang="ts">
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import type { Period } from '~/utils/dates'

const props = defineProps<{ initial: number, today: number }>()
const emit = defineEmits<{ apply: [period: Period], close: [] }>()
const { locale } = useI18n()
const month = ref(monthStart(props.initial))
const first = ref<number | null>(null)
const last = ref<number | null>(null)
const hover = ref<number | null>(null)
const start = computed(() => first.value ?? props.initial)
const end = computed(() => last.value ?? start.value)
const cells = computed(() => {
  const offset = (dayDate(month.value).getUTCDay() + 6) % 7
  const length = monthStart(month.value, 1) - month.value
  return Array.from({ length: length + offset }, (_, i) => i < offset ? null : month.value + i - offset)
})

function pick(day: number) {
  hover.value = null
  if (first.value === null || last.value !== null) {
    first.value = day
    last.value = null
  } else {
    last.value = Math.max(day, first.value)
    first.value = Math.min(day, first.value)
  }
}

function inside(day: number) {
  const to = last.value ?? hover.value ?? start.value
  return first.value !== null && day > Math.min(start.value, to) && day < Math.max(start.value, to)
}
</script>

<template>
  <AgendaDialog class="date-picker" :label="$t('choose')" @close="emit('close')">
    <h2>{{ $t('choose') }}</h2>
    <p>{{ $t('dateHint') }}</p>
    <div class="month-bar">
      <button class="square" :aria-label="$t('prevMonth')" @click="month = monthStart(month, -1)"><ChevronLeft /></button>
      <strong aria-live="polite">{{ formatDate(month, locale, { month: 'long', year: 'numeric' }) }}</strong>
      <button class="square" :aria-label="$t('nextMonth')" @click="month = monthStart(month, 1)"><ChevronRight /></button>
    </div>
    <div class="date-grid" @mouseleave="hover = null">
      <span v-for="i in 7" :key="i">{{ formatDate(i + 3, locale, { weekday: 'short' }) }}</span>
      <template v-for="(day, i) of cells" :key="i">
        <span v-if="day === null" />
        <button v-else :aria-label="fullDate(day, locale)" :aria-pressed="day === first || day === last"
                :class="{ inside: inside(day), current: day === today }"
                @mouseenter="hover = day" @click="pick(day)">{{ dayDate(day).getUTCDate() }}</button>
      </template>
    </div>
    <div class="dialog-actions">
      <button class="link" @click="month = monthStart(today); first = today; last = null">{{ $t('today') }}</button>
      <button class="action" :disabled="first === null" @click="emit('apply', { start, end })">
        {{ $t(start === end ? 'viewDay' : 'viewDates') }}
      </button>
    </div>
    <p v-if="first !== null" class="selected-dates" aria-live="polite">{{ dateRange(start, end, locale) }}</p>
  </AgendaDialog>
</template>
