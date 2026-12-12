<script setup lang="ts">
import { ChevronRight, ChevronDown, ChevronUp, MapPin } from '@lucide/vue'
import type { Clock } from '~/utils/dates'
import type { AgendaDay, Programme } from '~/utils/events'

const props = defineProps<{ group: AgendaDay, now: Clock, showCards: boolean, active: boolean }>()
const emit = defineEmits<{ select: [], preview: [event: Programme] }>()
const { locale } = useI18n()
const today = computed(() => props.group.day === props.now.day)
const list = useTemplateRef('list')
const expanded = ref(false)
const ended = computed(() => today.value ? props.group.events.filter(e => e.end <= props.now.minutes).length : 0)
const lineIndex = computed(() => props.group.events.filter(e => e.start <= props.now.minutes).length)

// A change of results needs a fresh starting point. Merely switching views
// keeps the browser's own scroll position for each existing list.
let needsPosition = false
function positionList() {
  const box = list.value
  if (!box || props.showCards) {
    needsPosition = true
    return
  }
  const target = box.querySelector<HTMLElement>('.now-line, .live')
  box.scrollTop = target ? target.offsetTop : 0
  needsPosition = false
}

onMounted(() => nextTick(positionList))
watch(() => props.showCards, hidden => {
  if (!hidden && needsPosition) positionList()
}, { flush: 'post' })
watch(() => props.group.events, () => {
  expanded.value = false
  positionList()
}, { flush: 'post' })
</script>

<template>
  <section :class="['column', { today, active }]">
    <button class="day-heading" :aria-label="fullDate(group.day, locale)" :aria-pressed="active" @click="emit('select')">
      <span class="weekday">{{ today ? $t('today') : shortWeekday(group.day, locale) }}</span>
      <strong>{{ dayDate(group.day).getUTCDate() }}</strong>
      <span class="mobile-title">{{ fullDate(group.day, locale) }}</span>
      <span class="mobile-count">{{ $t('count', group.events.length) }}</span>
      <ChevronRight class="heading-arrow" :size="17" />
    </button>
    <div v-show="!showCards" ref="list" class="day-scroll" role="group" :aria-label="fullDate(group.day, locale)" :class="{ expanded }">
      <button v-if="ended" class="earlier" :aria-expanded="expanded" @click="expanded = !expanded">
        {{ $t('earlier', { count: ended }) }} <ChevronUp v-if="expanded" /><ChevronDown v-else />
      </button>
      <template v-for="(event, i) of group.events" :key="event.title.en">
        <div v-if="today && lineIndex === i" class="now-line">{{ clockLabel(now.minutes) }}</div>
        <button class="entry" :class="sessionStatus(group.day, event, now)" @click="emit('preview', event)">
          <span class="entry-top">
            <time>{{ event.time }}</time>
            <CategoryIcon :type="event.types[0]!" />
          </span>
          <strong>{{ event.title[locale] }}</strong>
          <span class="venue"><MapPin :size="13" /> {{ event.venue.name }}</span>
          <span class="cost">
            {{ event.price ? $t('fee', { price: event.price }) : $t('free') }}
            <span v-if="sessionStatus(group.day, event, now) === 'live'" class="live-label">{{ $t('live') }}</span>
          </span>
        </button>
      </template>
      <div v-if="today && group.events.length && lineIndex === group.events.length" class="now-line">{{ clockLabel(now.minutes) }}</div>
      <p v-if="!group.events.length" class="empty">{{ $t('noMatch') }}</p>
      <p v-else-if="today && ended === group.events.length" class="empty">{{ $t('over') }}</p>
    </div>
  </section>
</template>
