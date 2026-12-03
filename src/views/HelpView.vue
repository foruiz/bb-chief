<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import HelpResultList from '../components/help/HelpResultList.vue'
import HelpSearchField from '../components/help/HelpSearchField.vue'
import HelpTablesList from '../components/help/HelpTablesList.vue'
import { HELP_CATEGORIES, HELP_ENTRIES } from '../domain/help/help-catalog'
import type { HelpLocale, HelpMatch } from '../domain/help/help-models'
import {
  groupMatchesByCategory,
  listAllEntries,
  searchHelpEntries,
} from '../domain/help/help-search'
import { HELP_TABLES, sortTablesByTitle } from '../domain/help/help-tables'

type HelpTab = 'skills' | 'tables'

const TABS: { id: HelpTab; label: string }[] = [
  { id: 'skills', label: 'help.tabs.skills' },
  { id: 'tables', label: 'help.tabs.tables' },
]

const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()

// La ayuda se abre siempre en Habilidades.
const activeTab = ref<HelpTab>('skills')

// La búsqueda solo afecta a las habilidades.
const query = ref('')
const expandedId = ref<string | null>(null)

const currentLocale = computed(() => locale.value as HelpLocale)

const result = computed(() => searchHelpEntries(HELP_ENTRIES, query.value, currentLocale.value))

const visibleMatches = computed<HelpMatch[]>(() => {
  if (result.value.status === 'idle') return listAllEntries(HELP_ENTRIES)
  if (result.value.status === 'results') return result.value.matches

  return []
})

const groups = computed(() => groupMatchesByCategory(visibleMatches.value, HELP_CATEGORIES))

const sortedTables = computed(() => sortTablesByTitle(HELP_TABLES, currentLocale.value))

const message = computed(() => {
  if (result.value.status === 'too-short') return t('help.tooShort')
  if (result.value.status === 'no-results') return t('help.noResults')

  return ''
})

// Volver regresa al origen. Sin origen válido, vuelve al menú.
const backRoute = computed(() => (route.query.from === 'match' ? '/match' : '/menu'))

function toggle(id: string) {
  expandedId.value = expandedId.value === id ? null : id
}

async function goBack() {
  await router.push(backRoute.value)
}

// Flechas izquierda/derecha y Inicio/Fin para moverse entre pestañas.
function onTabKeydown(event: KeyboardEvent) {
  const ids = TABS.map((tab) => tab.id)
  const index = ids.indexOf(activeTab.value)
  let next: number | null = null

  if (event.key === 'ArrowRight') next = (index + 1) % ids.length
  if (event.key === 'ArrowLeft') next = (index - 1 + ids.length) % ids.length
  if (event.key === 'Home') next = 0
  if (event.key === 'End') next = ids.length - 1

  if (next === null) return

  event.preventDefault()

  const nextId = ids[next]

  if (nextId === undefined) return

  activeTab.value = nextId
  document.getElementById(`help-tab-${nextId}`)?.focus()
}
</script>

<template>
  <main class="mx-auto flex h-full w-full max-w-2xl flex-col gap-4 px-4 py-4 sm:px-6">
    <h2 class="font-display text-2xl font-bold text-bb-text sm:text-3xl">
      {{ t('help.title') }}
    </h2>

    <div
      role="tablist"
      :aria-label="t('help.tabs.label')"
      class="grid grid-cols-2 gap-2 rounded-xl border border-bb-border bg-bb-surface p-1"
      @keydown="onTabKeydown"
    >
      <button
        v-for="tab in TABS"
        :id="`help-tab-${tab.id}`"
        :key="tab.id"
        type="button"
        role="tab"
        :data-testid="`help-tab-${tab.id}`"
        :aria-selected="activeTab === tab.id"
        :aria-controls="`help-panel-${tab.id}`"
        :tabindex="activeTab === tab.id ? 0 : -1"
        class="min-h-11 rounded-lg px-3 py-2 font-display text-lg font-bold uppercase tracking-wide transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bb-blue"
        :class="
          activeTab === tab.id ? 'bg-bb-blue text-white' : 'text-bb-muted hover:bg-bb-background'
        "
        @click="activeTab = tab.id"
      >
        {{ t(tab.label) }}
      </button>
    </div>

    <section
      v-if="activeTab === 'skills'"
      id="help-panel-skills"
      role="tabpanel"
      aria-labelledby="help-tab-skills"
      class="flex min-h-0 flex-1 flex-col gap-4"
    >
      <HelpSearchField v-model="query" />

      <p
        v-if="message"
        data-testid="help-message"
        role="status"
        class="rounded-lg border border-bb-border bg-bb-surface p-3 text-sm text-bb-muted"
      >
        {{ message }}
      </p>

      <div class="min-h-0 flex-1 overflow-y-auto">
        <HelpResultList
          v-if="groups.length > 0"
          :groups="groups"
          :query="query"
          :expanded-id="expandedId"
          @select="toggle"
        />
      </div>
    </section>

    <section
      v-else
      id="help-panel-tables"
      role="tabpanel"
      aria-labelledby="help-tab-tables"
      class="min-h-0 flex-1 overflow-y-auto"
    >
      <HelpTablesList :tables="sortedTables" />
    </section>

    <footer class="border-t border-bb-border pt-3">
      <button
        data-testid="help-back"
        type="button"
        class="min-h-12 w-full rounded-xl bg-amber-400 px-4 py-3 font-display text-xl font-bold uppercase tracking-wide text-amber-950 transition hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bb-amber-400"
        @click="goBack"
      >
        {{ t('help.back') }}
      </button>
    </footer>
  </main>
</template>
