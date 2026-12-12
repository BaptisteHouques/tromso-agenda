<script setup lang="ts">
import { ArrowUpRight, CalendarDays, ChevronLeft, ChevronRight, Search, X } from '@lucide/vue'
import type { Period } from '~/utils/dates'
import type { Session } from '~/utils/events'

const { t, locale } = useI18n()
useHead(() => ({
  title: t('whats') + ' | Tromsø',
  htmlAttrs: { lang: locale.value },
}))

const { now, today, start, end, selected, days, period, focusDay, canGoBack, canGoForward, move, reset, choose } = useAgenda()
const filters = ref(emptyFilters())
const groups = computed(() => agendaFor(days.value, filters.value))
const daily = computed(() => groups.value.find(group => group.day === selected.value))
const count = computed(() => groups.value.reduce((sum, group) => sum + group.events.length, 0))
const preview = ref<Session | null>(null)
const picker = ref(false)
const agenda = useTemplateRef('agenda')

function applyPeriod(range: Period) {
  picker.value = false
  choose(range)
}

function switchView(day: number | null) {
  selected.value = day
  if (agenda.value && agenda.value.getBoundingClientRect().top < 0) agenda.value.scrollIntoView()
}
</script>

<template>
  <SiteHeader :minutes="now.minutes" />
  <main id="agenda" ref="agenda" class="wrap">
    <div class="top-row">
      <div class="date-tools">
        <button class="square prev" :aria-label="t('previous')" :disabled="!canGoBack" @click="move(-1)"><ChevronLeft /></button>
        <h2 aria-live="polite">{{ dateRange(start, end, locale) }}</h2>
        <button class="square next" :aria-label="t('next')" :disabled="!canGoForward" @click="move(1)"><ChevronRight /></button>
        <button class="outline today-btn" @click="reset">{{ t('today') }}</button>
        <button class="outline choose" @click="picker = true"><CalendarDays :size="17" /> {{ t('choose') }}</button>
      </div>
      <label class="search">
        <Search :size="20" />
        <input v-model="filters.search" type="search" :placeholder="t('search')" :aria-label="t('search')">
      </label>
    </div>
    <div v-if="period" class="selected-range">
      {{ t('stayDates') }} · {{ dateRange(period.start, period.end, locale) }}
      <button :aria-label="t('clearDates')" @click="reset"><X :size="16" /></button>
    </div>
    <AgendaFilters v-model="filters" :daily="!!daily" @switch-view="switchView($event ? focusDay : null)" />
    <div v-if="!count && !daily" class="no-results">
      {{ t('noMatch') }} <button class="link" @click="filters = emptyFilters()">{{ t('clear') }}</button>
    </div>
    <div v-if="!daily && count" class="week-grid compact mobile-days" :style="{ '--columns': days.length }">
      <div v-for="day in days" :key="day" class="column" :class="{ today: day === today }">
        <button class="day-heading" :aria-label="fullDate(day, locale)" @click="switchView(day)">
          <span class="weekday">{{ day === today ? t('today') : shortWeekday(day, locale) }}</span>
          <strong>{{ dayDate(day).getUTCDate() }}</strong>
        </button>
      </div>
    </div>
    <div v-show="count || daily" class="week-grid" :class="{ compact: !!daily }" :style="{ '--columns': days.length }">
      <WeekColumn v-for="group in groups" :key="group.day" :group="group" :now="now"
                  :show-cards="!!daily" :active="group.day === selected"
                  @select="switchView(group.day)" @preview="preview = { day: group.day, event: $event }" />
    </div>
    <DayCards v-if="daily" :group="daily" :now="now" @back="switchView(null)" @clear="filters = emptyFilters()"
              @preview="preview = { day: focusDay, event: $event }" />
    <TourSection :daily="!!daily" />
  </main>
  <footer>
    <div class="wrap">
      <a class="wordmark" href="https://www.visittromso.no/">Tromsø<span aria-hidden="true">✳</span></a>
      <a href="https://www.visittromso.no/tourist-information">{{ t('info') }} <ArrowUpRight /></a>
      <a href="https://www.visittromso.no/whats-on-month-to-month">{{ t('monthly') }} <ArrowUpRight /></a>
      <a href="https://www.visittromso.no/getting-around">{{ t('transport') }} <ArrowUpRight /></a>
      <small>{{ t('sample') }}</small>
    </div>
  </footer>
  <DatePicker v-if="picker" :today="today" :initial="focusDay" @close="picker = false" @apply="applyPeriod" />
  <EventPreview v-if="preview" v-bind="preview" @close="preview = null" />
</template>
