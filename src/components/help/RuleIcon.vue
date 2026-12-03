<script setup lang="ts">
import { computed } from 'vue'
import { ruleIconComponent } from './rule-icons'

const props = withDefaults(defineProps<{ name: string; sizeClass?: string }>(), {
  sizeClass: 'size-6',
})

const icon = computed(() => ruleIconComponent(props.name))
</script>

<template>
  <span
    v-if="icon"
    aria-hidden="true"
    :class="['inline-flex shrink-0 items-center justify-center text-bb-text', sizeClass]"
  >
    <component :is="icon" class="size-full" />
  </span>
</template>
