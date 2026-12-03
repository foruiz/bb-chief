/**
 * Tablas de la ayuda: ordenación y nombres.
 *
 * Ubicación en el repositorio: src/domain/__test__/help-tables.spec.ts
 */
import { describe, expect, it } from 'vitest'
import { HELP_TABLES, localizedText, sortTablesByTitle, type HelpTable } from '../help/help-tables'

function table(id: string, es: string, en: string | null = null): HelpTable {
  return {
    id,
    nombre: { es, en },
    dado: '1D6',
    pagina_reglamento: 1,
    pagina_pdf: 1,
    resultados: [],
  }
}

describe('sortTablesByTitle', () => {
  const TABLES = [table('lesiones', 'Lesiones'), table('clima', 'Clima'), table('dados', 'Dados')]

  it('ordena las tablas alfabéticamente por título', () => {
    const ids = sortTablesByTitle(TABLES, 'es').map((item) => item.id)

    expect(ids).toEqual(['clima', 'dados', 'lesiones'])
  })

  it('no modifica el array original', () => {
    sortTablesByTitle(TABLES, 'es')

    expect(TABLES.map((item) => item.id)).toEqual(['lesiones', 'clima', 'dados'])
  })

  it('usa el título en inglés cuando existe', () => {
    const tables = [table('a', 'Clima', 'Weather'), table('b', 'Dados', 'Dice')]

    expect(sortTablesByTitle(tables, 'en').map((item) => item.id)).toEqual(['b', 'a'])
  })
})

describe('localizedText', () => {
  it('usa el español cuando el inglés es null', () => {
    expect(localizedText({ es: 'Clima', en: null }, 'en')).toBe('Clima')
  })
})

describe('títulos de las tablas reales', () => {
  it('no empiezan por el prefijo "Tabla de"', () => {
    const names = HELP_TABLES.map((item) => localizedText(item.nombre, 'es'))

    expect(names.every((name) => !name.startsWith('Tabla de'))).toBe(true)
  })
})
