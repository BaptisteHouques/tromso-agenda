<script setup lang="ts">
import { CalendarDays, Clock3, MapPin, Ticket, Languages, Users, ChevronDown, ChevronUp } from '@lucide/vue'
import type { Session } from '~/utils/events'
defineProps<Session>()
defineEmits<{ close: [] }>()
const { locale } = useI18n()
const details = ref(false)
</script>

<template>
  <AgendaDialog class="preview" :label="event.title[locale]" @close="$emit('close')">
    <EventImage :event="event" />
    <div class="preview-inner">
      <span>{{ event.types.map(type => $t('types.' + type)).join(' · ') }}</span>
      <h2>{{ event.title[locale] }}</h2>
      <p>{{ event.description[locale] }}</p>
      <ul>
        <li><CalendarDays /> {{ fullDate(day, locale) }} {{ dayDate(day).getUTCFullYear() }}</li>
        <li><Clock3 /> {{ event.time }} – {{ clockLabel(event.end) }}</li>
        <li><MapPin /> {{ event.venue.name }} · {{ event.venue.address }}, Tromsø</li>
        <li><Ticket /> {{ event.price ? $t('fee', { price: event.price }) : $t('free') }} · {{ $t('admission.' + event.admission) }}</li>
        <li><Languages /> {{ event.languages.map(lang => $t('languages.' + lang)).join(', ') }}</li>
        <li><Users /> {{ event.audience.map(group => $t('audience.' + group)).join(', ') }}</li>
      </ul>
      <button class="action" :aria-expanded="details" @click="details = !details">
        {{ $t(details ? 'less' : 'details') }} <ChevronUp v-if="details" /><ChevronDown v-else />
      </button>
      <dl v-if="details">
        <dt>{{ $t('organiser') }}</dt><dd>{{ event.organiser }}</dd>
        <dt>{{ $t('fields.area') }}</dt><dd>{{ $t('area.' + event.venue.area) }}</dd>
        <dt>{{ $t('fields.venue') }}</dt><dd>{{ $t('venue.' + event.venue.type) }}</dd>
        <dt>{{ $t('fields.access') }}</dt>
        <dd>{{ event.venue.access.map(item => $t('access.' + item)).join(', ') || $t('ask') }}</dd>
      </dl>
      <small>{{ $t('sample') }}</small>
    </div>
  </AgendaDialog>
</template>
