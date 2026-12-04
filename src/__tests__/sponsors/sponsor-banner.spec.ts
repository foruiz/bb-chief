/**
 * Banner de patrocinadores: rotación, pausa con pestaña oculta, limpieza y accesibilidad.
 *
 * Ubicación en el repositorio: src/__tests__/sponsors/sponsor-banner.spec.ts
 * Componente: src/components/sponsors/SponsorBanner.vue
 */
import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import SponsorBanner from '../../components/sponsors/SponsorBanner.vue'
import { SPONSOR_NAMES } from '../../domain/sponsors/sponsor-catalog'

const ONE_MINUTE_MS = 60_000

let documentHidden = false
const wrappers: VueWrapper[] = []

function setDocumentHidden(value: boolean) {
  documentHidden = value
  document.dispatchEvent(new Event('visibilitychange'))
}

function render() {
  const wrapper = mount(SponsorBanner, { attachTo: document.body })
  wrappers.push(wrapper)
  return wrapper
}

async function renderWithImage() {
  const wrapper = render()

  await vi.waitFor(() => expect(wrapper.find('img').exists()).toBe(true))

  return wrapper
}

function altOf(wrapper: VueWrapper): string | undefined {
  return wrapper.find('img').attributes('alt')
}

describe('SponsorBanner', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    documentHidden = false

    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => documentHidden,
    })
  })

  afterEach(() => {
    // Desmonta antes de restaurar los temporizadores reales.
    for (const wrapper of wrappers.splice(0)) {
      if (wrapper.exists()) wrapper.unmount()
    }

    vi.restoreAllMocks()
    vi.useRealTimers()
    document.body.innerHTML = ''
    documentHidden = false
  })

  it('muestra una imagen al montarse con el nombre del catálogo como texto alternativo', async () => {
    const wrapper = await renderWithImage()

    expect(Object.values(SPONSOR_NAMES)).toContain(altOf(wrapper))
  })

  it('no es un enlace', async () => {
    const wrapper = await renderWithImage()

    expect(wrapper.find('a').exists()).toBe(false)
  })

  it('está oculto en pantallas de menos de 320 px', () => {
    const wrapper = render()

    const container = wrapper.find('[data-testid="sponsor-banner"]')

    expect(container.classes()).toEqual(expect.arrayContaining(['hidden', 'min-[320px]:block']))
  })

  it('cada minuto cambia a una imagen distinta de la anterior', async () => {
    const wrapper = await renderWithImage()
    const first = altOf(wrapper)

    vi.advanceTimersByTime(ONE_MINUTE_MS)

    await vi.waitFor(() => expect(altOf(wrapper)).not.toBe(first))
  })

  it('pausa la rotación cuando la pestaña queda oculta', async () => {
    await renderWithImage()

    setDocumentHidden(true)

    expect(vi.getTimerCount()).toBe(0)
  })

  it('al volver a mostrarse, continúa el minuto donde se quedó', () => {
    // Fecha de montaje: en el reloj simulado, el montaje es síncrono.
    const mountedAt = Date.now()
    render()

    // Han pasado 20 s del minuto cuando la pestaña se oculta.
    vi.advanceTimersByTime(20_000)
    setDocumentHidden(true)
    const pausedAt = Date.now()

    // El tiempo con la pestaña oculta no debe contar para la rotación.
    vi.advanceTimersByTime(100_000)

    const timeoutSpy = vi.spyOn(globalThis, 'setTimeout')

    setDocumentHidden(false)

    const expectedRemaining = ONE_MINUTE_MS - (pausedAt - mountedAt)

    expect(timeoutSpy).toHaveBeenLastCalledWith(expect.any(Function), expectedRemaining)
  })

  it('al desmontarse no deja temporizadores pendientes', async () => {
    const wrapper = await renderWithImage()

    wrapper.unmount()

    expect(vi.getTimerCount()).toBe(0)
  })

  it('al volver a montarse reinicia el minuto', async () => {
    const first = render()
    await vi.waitFor(() => expect(first.find('img').exists()).toBe(true))

    vi.advanceTimersByTime(30_000)
    first.unmount()

    const timeoutSpy = vi.spyOn(globalThis, 'setTimeout')

    render()

    expect(timeoutSpy).toHaveBeenLastCalledWith(expect.any(Function), ONE_MINUTE_MS)
  })
})
