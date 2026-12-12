<script setup lang="ts">
import type { Programme } from '~/utils/events'
defineProps<{ event: Programme }>()
</script>

<template>
  <span class="event-image">
    <template v-if="event.photo">
      <img :src="'/images/' + event.photo + '.webp'" alt="">
      <small>© {{ photoCredits[event.photo] }}</small>
    </template>
    <CategoryIcon v-else :type="event.types[0]!" />
  </span>
</template>
