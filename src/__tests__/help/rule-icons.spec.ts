/**
 * Iconos de las tablas de la ayuda.
 *
 * Ubicación en el repositorio: src/__tests__/help/rule-icons.spec.ts
 */
import { describe, expect, it } from 'vitest'
import { HELP_TABLES } from '../../domain/help/help-tables'
import { RULE_ICON_KEYS, ruleIconComponent } from '../../components/help/rule-icons'

describe('iconos de las tablas', () => {
  it('cada icono usado en el JSON tiene su componente', () => {
    const rowsWithIcon = HELP_TABLES.flatMap((table) =>
      table.resultados
        .filter((row): row is typeof row & { icono: NonNullable<typeof row.icono> } =>
          Boolean(row.icono),
        )
        .map((row) => ({ tableId: table.id, rowId: row.id, icono: row.icono })),
    )

    for (const item of rowsWithIcon) {
      expect(ruleIconComponent(item.icono), `${item.tableId} / ${item.rowId}`).not.toBeNull()
    }
  })

  it('cada componente registrado se usa en alguna tabla', () => {
    const used = new Set(HELP_TABLES.flatMap((table) => table.resultados.map((row) => row.icono)))

    expect(RULE_ICON_KEYS.every((key) => used.has(key))).toBe(true)
  })

  it('devuelve null para una clave desconocida', () => {
    expect(ruleIconComponent('no_existe')).toBeNull()
  })
})
