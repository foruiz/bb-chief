<script lang="ts">
/**
 * Lista de imágenes disponibles, cargadas de forma perezosa (sin eager).
 * Se evalúa una sola vez y solo avisa de los ficheros sin nombre en el catálogo.
 */
const sponsorLoaders = import.meta.glob<string>('../../assets/images/sponsors/*.png', {
  import: 'default',
  query: '?url',
})

function sponsorIdFromPath(path: string): string {
  return (
    path
      .split('/')
      .pop()
      ?.replace(/\.png$/i, '') ?? ''
  )
}

const loaders = new Map<string, () => Promise<string>>()

for (const [path, loader] of Object.entries(sponsorLoaders)) {
  const id = sponsorIdFromPath(path)

  if (!SPONSOR_NAMES[id]?.trim()) {
    console.warn(`[SponsorBanner] «${id}» no tiene nombre en el catálogo y no se mostrará.`)
    continue
  }

  loaders.set(id, loader)
}

const sponsorIds = [...loaders.keys()]

// Con una sola imagen no hay nada que rotar.
const canRotate = sponsorIds.length > 1

const ROTATION_INTERVAL_MS = 60_000
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { SPONSOR_NAMES } from '../../domain/sponsors/sponsor-catalog'
import { pickNextSponsor } from '../../domain/sponsors/sponsor-rotation'

const currentId = ref<string | null>(null)
const currentSrc = ref<string | null>(null)

const currentAlt = computed(() => (currentId.value ? (SPONSOR_NAMES[currentId.value] ?? '') : ''))

let mounted = false
// Invalida las cargas pendientes si cambia la imagen o el componente se desmonta.
let loadToken = 0

let timerId: ReturnType<typeof setTimeout> | null = null
// Tiempo que queda para la siguiente rotación. Se conserva al pausar.
let remainingMs = ROTATION_INTERVAL_MS
let startedAt = 0

async function showSponsor(id: string) {
  const loader = loaders.get(id)

  if (!loader) return

  const token = ++loadToken

  try {
    const src = await loader()

    if (!mounted || token !== loadToken) return

    currentId.value = id
    currentSrc.value = src
  } catch {
    console.warn(`[SponsorBanner] No se ha podido cargar la imagen «${id}».`)
  }
}

function showNext() {
  const next = pickNextSponsor(sponsorIds, currentId.value)

  if (next) void showSponsor(next)
}

function clearTimer() {
  if (timerId !== null) {
    clearTimeout(timerId)
    timerId = null
  }
}

function startTimer() {
  clearTimer()
  startedAt = Date.now()
  timerId = setTimeout(onTick, remainingMs)
}

function pauseTimer() {
  if (timerId === null) return

  clearTimer()
  remainingMs = Math.max(0, remainingMs - (Date.now() - startedAt))
}

function onTick() {
  timerId = null
  remainingMs = ROTATION_INTERVAL_MS
  showNext()
  startTimer()
}

function onVisibilityChange() {
  if (document.hidden) {
    pauseTimer()
    return
  }

  if (mounted && canRotate && timerId === null) startTimer()
}

onMounted(() => {
  mounted = true

  // Cada montaje elige una imagen al azar.
  showNext()

  if (canRotate) {
    document.addEventListener('visibilitychange', onVisibilityChange)

    if (!document.hidden) startTimer()
  }
})

onBeforeUnmount(() => {
  mounted = false
  loadToken++
  clearTimer()
  document.removeEventListener('visibilitychange', onVisibilityChange)
})
</script>

<template>
  <!--
    Contenedor fijo: siempre es el mismo elemento, aunque la imagen aún no se haya cargado.
    Oculto en pantallas de menos de 320 px de ancho o de menos de 550 px de alto.
    Decorativo: sin enlace.
  -->
  <div
    data-testid="sponsor-banner"
    class="hidden w-full mb-3 min-[320px]:block max-h-[549px]:hidden"
  >
    <div v-if="currentSrc" class="mx-auto w-full max-w-xl">
      <Transition name="sponsor-fade" mode="out-in">
        <img
          :key="currentId ?? ''"
          :src="currentSrc"
          :alt="currentAlt"
          draggable="false"
          class="block aspect-[1281/243] h-auto w-full"
        />
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.sponsor-fade-enter-active,
.sponsor-fade-leave-active {
  transition: opacity 300ms ease;
}

.sponsor-fade-enter-from,
.sponsor-fade-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .sponsor-fade-enter-active,
  .sponsor-fade-leave-active {
    transition: none;
  }
}
</style>
