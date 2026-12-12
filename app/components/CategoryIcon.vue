<script setup lang="ts">
import {
  Music2, Drama, MicVocal, PartyPopper, Clapperboard, TentTree, Palette,
  Footprints, ShoppingBasket, BookOpen, MessagesSquare, Users,
} from '@lucide/vue'
defineProps<{ type: string }>()
const icons: Record<string, typeof Music2> = {
  music: Music2, theatre: Drama, comedy: MicVocal, nightlife: PartyPopper, film: Clapperboard,
  festival: TentTree, art: Palette, sport: Footprints, market: ShoppingBasket,
  workshop: BookOpen, quiz: MessagesSquare, social: Users,
}
</script>

<template>
  <span :class="['category', type]" :title="$t('types.' + type)">
    <component :is="icons[type]" aria-hidden="true" />
    <span class="sr-only">{{ $t('types.' + type) }}</span>
  </span>
</template>
