/**
 * Selección de la siguiente imagen de patrocinador.
 *
 * Ubicación en el repositorio: src/domain/sponsors/sponsor-rotation.ts
 *
 * Reglas:
 * - Con una sola imagen, siempre se devuelve esa.
 * - Con varias, nunca se devuelve la imagen actual.
 * - Sin imágenes, devuelve null.
 * - Al montar el componente se llama con current = null.
 */
export function pickNextSponsor(
  sponsors: readonly string[],
  current: string | null,
  random: () => number = Math.random,
): string | null {
  if (sponsors.length === 0) return null

  const candidates =
    sponsors.length > 1 ? sponsors.filter((sponsor) => sponsor !== current) : sponsors

  const index = Math.min(Math.floor(random() * candidates.length), candidates.length - 1)

  return candidates[index] ?? null
}
