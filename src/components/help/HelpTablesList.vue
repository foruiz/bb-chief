<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { HelpLocale } from '../../domain/help/help-models'
import {
  localizedText,
  type HelpTable,
  type HelpTableRow,
  type HelpTableText,
} from '../../domain/help/help-tables'
import RuleIcon from './RuleIcon.vue'

const props = defineProps<{ tables: HelpTable[] }>()

const { t, locale } = useI18n()

const expandedId = ref<string | null>(null)

const currentLocale = computed(() => locale.value as HelpLocale)

function toggle(id: string) {
  expandedId.value = expandedId.value === id ? null : id
}

function text(value: HelpTableText): string {
  return localizedText(value, currentLocale.value)
}

function rangeLabel(row: HelpTableRow): string {
  if (row.desde === undefined) return '—'
  if (row.hasta === undefined || row.hasta === row.desde) return String(row.desde)

  return `${row.desde}–${row.hasta}`
}

function effectLabel(row: HelpTableRow): string {
  if (row.efecto) return text(row.efecto)
  if (row.atributo) return `${row.modificador} ${row.atributo}`

  return ''
}

// Las filas sin rango (por ejemplo, las caras de un dado) muestran su icono en la columna Tirada.
function showsIconInRange(row: HelpTableRow): boolean {
  return row.icono !== undefined && row.desde === undefined
}
</script>

<template>
  <ul data-testid="help-tables" class="space-y-2">
    <li v-for="table in props.tables" :key="table.id">
      <button
        type="button"
        class="flex w-full items-center justify-between gap-3 rounded-xl border border-bb-border bg-bb-surface p-3 text-left shadow-sm transition hover:border-bb-blue focus-visible:outline-2 focus-visible:outline-bb-blue"
        :aria-expanded="expandedId === table.id"
        :aria-controls="`help-table-${table.id}`"
        @click="toggle(table.id)"
      >
        <span class="font-display text-lg font-bold text-bb-text">{{ text(table.nombre) }}</span>
        <span aria-hidden="true" class="text-xl font-bold text-bb-blue">
          {{ expandedId === table.id ? '−' : '+' }}
        </span>
      </button>

      <article
        v-if="expandedId === table.id"
        :id="`help-table-${table.id}`"
        data-testid="help-table-detail"
        class="mt-2 rounded-xl border border-bb-blue/30 bg-bb-blue-soft/40 p-4"
      >
        <p class="text-xs font-semibold uppercase tracking-wide text-bb-muted">
          {{ table.dado }} ({{ t('help.tables.reference', { page: table.pagina_reglamento }) }})
        </p>

        <div class="mt-3 overflow-x-auto">
          <table class="w-full table-fixed text-left text-sm">
            <thead>
              <tr class="text-xs uppercase tracking-wide text-bb-muted">
                <th scope="col" class="w-20 pb-2 pr-2 text-center font-semibold">
                  {{ t('help.tables.range') }}
                </th>
                <th scope="col" class="w-[38%] pb-2 pr-3 font-semibold">
                  {{ t('help.tables.result') }}
                </th>
                <th scope="col" class="pb-2 font-semibold">{{ t('help.tables.effect') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in table.resultados"
                :key="row.id"
                class="border-t border-bb-border align-top"
              >
                <td class="py-2 pr-2 text-center font-semibold tabular-nums text-bb-text">
                  <div v-if="showsIconInRange(row)" class="flex justify-center">
                    <RuleIcon :name="row.icono!" size-class="size-12" />
                  </div>
                  <template v-else>{{ rangeLabel(row) }}</template>
                </td>
                <td class="py-2 pr-3 font-semibold text-bb-text">{{ text(row.nombre) }}</td>
                <td class="break-words py-2 text-bb-muted">{{ effectLabel(row) }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="table.notas?.length" class="mt-3">
          <p class="text-xs font-semibold uppercase tracking-wide text-bb-muted">
            {{ t('help.tables.notes') }}
          </p>
          <p v-for="(note, index) in table.notas" :key="index" class="mt-1 text-sm text-bb-text">
            {{ text(note) }}
          </p>
        </div>

        <div
          v-if="table.pendiente"
          role="note"
          class="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"
        >
          <span class="font-semibold">{{ t('help.tables.pending') }}:</span>
          {{ text(table.pendiente) }}
        </div>
      </article>
    </li>
  </ul>
</template>
