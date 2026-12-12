<script setup lang="ts">
import { X } from '@lucide/vue'

defineOptions({ inheritAttrs: false })
defineProps<{ label: string }>()
const emit = defineEmits<{ close: [] }>()
const dialog = useTemplateRef('dialog')

onMounted(() => dialog.value?.showModal())
onBeforeUnmount(() => dialog.value?.close())
</script>

<template>
  <Teleport to="body">
    <dialog
      ref="dialog" v-bind="$attrs" :aria-label="label"
      @cancel.prevent="emit('close')" @click.self="emit('close')"
    >
      <div class="dialog-body">
        <button class="close" :aria-label="$t('close')" @click="emit('close')"><X /></button>
        <slot />
      </div>
    </dialog>
  </Teleport>
</template>
