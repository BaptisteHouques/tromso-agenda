<script setup lang="ts">
import { MapPin, Globe, Plus, ChevronDown, Menu, X, ArrowUpRight } from '@lucide/vue'
defineProps<{ minutes: number }>()
const { locale, setLocale } = useI18n()
const menu = ref(false)
const language = ref(false)
const header = useTemplateRef('header')
const trigger = useTemplateRef('trigger')

function closeMenus() {
  language.value = false
  menu.value = false
}
function outside(event: Event) {
  if (!header.value?.contains(event.target as Node)) closeMenus()
}
onMounted(() => document.addEventListener('pointerdown', outside))
onBeforeUnmount(() => document.removeEventListener('pointerdown', outside))
</script>

<template>
  <header ref="header" @keydown.esc="closeMenus(); trigger?.focus()">
    <div class="utility">
      <div class="wrap">
        <span><MapPin :size="15" /> Tromsø, {{ $t('norway') }} <span class="divider" /> {{ clockLabel(minutes) }}</span>
        <div class="language">
          <button :aria-expanded="language" @click="language = !language; menu = false">
            <Globe :size="15" /> {{ locale === 'en' ? 'English' : 'Norsk' }} <ChevronDown :size="14" />
          </button>
          <div v-if="language" class="dropdown">
            <button v-for="lang in ['en', 'nb'] as const" :key="lang" :lang="lang" :aria-pressed="lang === locale"
                    @click="setLocale(lang); closeMenus()">{{ lang === 'en' ? 'English' : 'Norsk' }}</button>
          </div>
        </div>
      </div>
    </div>
    <div class="navigation wrap">
      <a class="wordmark" href="https://www.visittromso.no/" aria-label="Visit Tromsø">Tromsø</a>
      <nav :class="{ open: menu }" @click="closeMenus">
        <a href="https://www.visittromso.no/see-do">{{ $t('see') }}</a>
        <a href="#agenda" aria-current="page">{{ $t('whats') }}</a>
        <a href="https://www.visittromso.no/eat-and-drink">{{ $t('eat') }}</a>
        <a href="https://www.visittromso.no/accommodation">{{ $t('stay') }}</a>
        <a href="https://www.visittromso.no/plan-your-trip">{{ $t('plan') }}</a>
      </nav>
      <a class="submit" href="https://forms.cloud.microsoft/e/gYu1KwrDxG" target="_blank" rel="noopener noreferrer">
        <Plus :size="18" /> {{ $t('submit') }} <ArrowUpRight :size="15" />
      </a>
      <button ref="trigger" class="menu" :aria-label="$t('menu')" :aria-expanded="menu" @click="menu = !menu; language = false">
        <X v-if="menu" /><Menu v-else />
      </button>
    </div>
  </header>
  <div class="hero">
    <img src="~/assets/images/comedy-hero.jpg" width="1543" height="600" alt="" fetchpriority="high">
    <div class="wrap"><h1>{{ $t('hero') }}</h1></div>
    <small>© {{ photoCredits.comedy }}</small>
  </div>
</template>
