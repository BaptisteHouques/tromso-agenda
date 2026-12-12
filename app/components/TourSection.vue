<script setup lang="ts">
import { ArrowUpRight } from '@lucide/vue'
defineProps<{ daily: boolean }>()
const tours = [
  { key: 'fjord', path: 'fjord-excursion' },
  { key: 'whale', path: 'whale-watching' },
  { key: 'aurora', path: 'northern-lights' },
]
</script>

<template>
  <section class="tours" :class="{ banner: !daily }">
    <div v-if="!daily" class="tour-photo">
      <img src="/images/tromso.webp" alt="" loading="lazy">
      <small>© {{ photoCredits.tromso }}</small>
    </div>
    <div class="tour-copy">
      <h2>{{ $t(daily ? 'moreThings' : 'explore') }}</h2>
      <template v-if="daily">
        <p>{{ $t('availability') }}</p>
        <div class="tour-links">
          <a v-for="tour of tours" :key="tour.key" :href="'https://www.visittromso.no/' + tour.path" target="_blank" rel="noopener">
            <span class="tour-photo">
              <img :src="'/images/' + tour.key + '.webp'" alt="" loading="lazy">
              <small>© {{ photoCredits[tour.key] }}</small>
            </span>
            <strong>{{ $t('tours.' + tour.key) }} <ArrowUpRight :size="18" /></strong>
            {{ $t('duration.' + tour.key) }}
          </a>
        </div>
      </template>
      <a class="action" href="https://www.visittromso.no/book-activities" target="_blank" rel="noopener">
        {{ $t('book') }} <ArrowUpRight :size="18" />
      </a>
    </div>
  </section>
</template>
