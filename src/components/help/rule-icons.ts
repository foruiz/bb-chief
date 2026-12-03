/**
 * Iconos de las tablas de la ayuda, indexados por la clave que aparece en el JSON.
 *
 * Ubicación en el repositorio: src/components/help/rule-icons.ts
 * Componentes: src/components/icons/rules/
 */
import type { Component } from 'vue'
import PushIcon from '../icons/rules/PushIcon.vue'
import AttackerDownIcon from '../icons/rules/AttackerDownIcon.vue'
import DefenderDownIcon from '../icons/rules/DefenderDownIcon.vue'
import DefenderStumblesIcon from '../icons/rules/DefenderStumblesIcon.vue'
import BothDownIcon from '../icons/rules/BothDownIcon.vue'

const RULE_ICONS: Record<string, Component> = {
  push: PushIcon,
  attacker_down: AttackerDownIcon,
  defender_down: DefenderDownIcon,
  defender_stumbles: DefenderStumblesIcon,
  both_down: BothDownIcon,
}

export const RULE_ICON_KEYS: string[] = Object.keys(RULE_ICONS)

/** Devuelve el componente de una clave, o null si no existe. */
export function ruleIconComponent(key: string): Component | null {
  return RULE_ICONS[key] ?? null
}
