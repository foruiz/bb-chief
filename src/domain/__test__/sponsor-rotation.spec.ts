/**
 * Selección de la siguiente imagen de patrocinador.
 *
 * Ubicación en el repositorio: src/domain/__test__/sponsor-rotation.spec.ts
 */
import { describe, expect, it } from 'vitest'
import { pickNextSponsor } from '../sponsors/sponsor-rotation'

const SPONSORS = ['a', 'b', 'c']

describe('pickNextSponsor', () => {
  it('devuelve null si no hay patrocinadores', () => {
    expect(pickNextSponsor([], null)).toBeNull()
  })

  it('devuelve la única imagen aunque sea la actual', () => {
    expect(pickNextSponsor(['a'], 'a')).toBe('a')
  })

  it('al montar, puede elegir cualquier imagen', () => {
    expect(pickNextSponsor(SPONSORS, null, () => 0)).toBe('a')
    expect(pickNextSponsor(SPONSORS, null, () => 0.99)).toBe('c')
  })

  it('nunca devuelve la imagen actual', () => {
    const randomValues = [0, 0.3, 0.6, 0.999]

    for (const value of randomValues) {
      expect(pickNextSponsor(SPONSORS, 'a', () => value)).not.toBe('a')
      expect(pickNextSponsor(SPONSORS, 'b', () => value)).not.toBe('b')
    }
  })

  it('elige entre las imágenes distintas de la actual', () => {
    expect(pickNextSponsor(SPONSORS, 'a', () => 0)).toBe('b')
    expect(pickNextSponsor(SPONSORS, 'a', () => 0.99)).toBe('c')
  })

  it('no sale del rango aunque el generador devuelva 1', () => {
    expect(pickNextSponsor(SPONSORS, null, () => 1)).toBe('c')
  })
})
