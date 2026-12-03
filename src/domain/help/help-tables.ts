/**
 * Tablas de juego de la ayuda: carga y ordenación.
 *
 * Ubicación en el repositorio: src/domain/help/help-tables.ts
 * Fuente: src/assets/data/help/blood_bowl_tablas_2025.json
 */
import data from '../../assets/data/help/blood_bowl_tables_2025.json'
import type { HelpLocale } from './help-models'

export interface HelpTableText {
  es: string
  en: string | null
}

export interface HelpTableRow {
  id: string
  nombre: HelpTableText
  desde?: number
  hasta?: number
  efecto?: HelpTableText
  atributo?: string
  modificador?: number
  icono?: string
  referencia?: string
}

export interface HelpTable {
  id: string
  nombre: HelpTableText
  dado: string
  pagina_reglamento: number
  pagina_pdf: number
  resultados: HelpTableRow[]
  notas?: HelpTableText[]
  pendiente?: HelpTableText
}

export const HELP_TABLES = data.tablas as HelpTable[]

/** Devuelve el texto en el idioma pedido; si no existe, el español. */
export function localizedText(text: HelpTableText, locale: HelpLocale): string {
  return text[locale] ?? text.es
}

/** Ordena las tablas alfabéticamente por su título en el idioma activo. */
export function sortTablesByTitle(tables: HelpTable[], locale: HelpLocale): HelpTable[] {
  return [...tables].sort((a, b) =>
    localizedText(a.nombre, locale).localeCompare(localizedText(b.nombre, locale), locale),
  )
}
