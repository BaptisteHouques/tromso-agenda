<script setup lang="ts">
import type { FilterKey, Filters } from '~/utils/events'
defineProps<{ field: FilterKey }>()
const filters = defineModel<Filters>({ required: true })
</script>

<template>
  <fieldset>
    <legend>{{ $t('fields.' + field) }}</legend>
    <label v-for="value in filterOptions[field]" :key="value">
      <input v-model="filters[field]" type="checkbox" :value="value">
      {{ $t(field + '.' + value) }}
    </label>
  </fieldset>
</template>
