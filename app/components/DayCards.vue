<script setup lang="ts">
import { ArrowLeft, ChevronDown, ChevronUp, MapPin } from '@lucide/vue'
import type { Clock } from '~/utils/dates'
import type { AgendaDay, Programme } from '~/utils/events'
const props = defineProps<{ group: AgendaDay, now: Clock }>()
defineEmits<{ back: [], preview: [event: Programme], clear: [] }>()
const { locale } = useI18n()
const earlier = ref(false)
const finished = computed(() => props.group.day === props.now.day
  ? props.group.events.filter(event => event.end <= props.now.minutes).length : 0)
watch(() => props.group.day, () => { earlier.value = false })
</script>

<template>
  <section class="daily">
    <button class="link" @click="$emit('back')"><ArrowLeft :size="17" /> {{ $t('back') }}</button>
    <h2>{{ fullDate(group.day, locale) }} <span>{{ $t('count', group.events.length) }}</span></h2>
    <button v-if="finished" class="earlier" :aria-expanded="earlier" @click="earlier = !earlier">
      {{ $t('earlier', { count: finished }) }} <ChevronUp v-if="earlier" /><ChevronDown v-else />
    </button>
    <p v-if="!group.events.length">
      {{ $t('noMatch') }} <button class="link" @click="$emit('clear')">{{ $t('clear') }}</button>
    </p>
    <p v-else-if="!earlier && finished === group.events.length">{{ $t('over') }}</p>
    <div class="cards">
      <button v-for="event in group.events" v-show="!finished || earlier || event.end > now.minutes"
              :key="event.title.en" class="card" :class="sessionStatus(group.day, event, now)" @click="$emit('preview', event)">
        <EventImage :event="event" />
        <span class="card-main">
          <span class="entry-top">
            <time>{{ event.time }}</time>
            <span v-if="sessionStatus(group.day, event, now) === 'live'" class="live-label">{{ $t('live') }}</span>
            <span class="cost">{{ event.price ? $t('fee', { price: event.price }) : $t('free') }}</span>
          </span>
          <strong>{{ event.title[locale] }}</strong>
          <span class="venue"><MapPin :size="14" /> {{ event.venue.name }} · {{ $t('types.' + event.types[0]) }}</span>
        </span>
      </button>
    </div>
  </section>
</template>
