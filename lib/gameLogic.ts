import { Player } from '@/types'

/** Selecciona N elementos aleatorios de un array */
function seleccionarAleatorios<T>(array: T[], cantidad: number): T[] {
  const cantidadSegura = Math.min(cantidad, array.length)
  const copia = [...array]
  const seleccionados: T[] = []
  for (let i = 0; i < cantidadSegura; i++) {
    const indice = Math.floor(Math.random() * copia.length)
    seleccionados.push(copia.splice(indice, 1)[0])
  }
  return seleccionados
}

/** Asigna roles a los jugadores activos. Valida que la cantidad de impostores sea coherente. */
export function asignarRoles(
  jugadoresActivos: Player[],
  cantidadImpostores: number,
): Record<string, 'word' | 'impostor'> {
  const cantidadSegura = Math.max(1, Math.min(cantidadImpostores, jugadoresActivos.length - 1))
  const impostores = seleccionarAleatorios(jugadoresActivos, cantidadSegura)
  const idsImpostores = new Set(impostores.map((j) => j.id))

  const asignaciones: Record<string, 'word' | 'impostor'> = {}
  for (const jugador of jugadoresActivos) {
    asignaciones[jugador.id] = idsImpostores.has(jugador.id) ? 'impostor' : 'word'
  }
  return asignaciones
}

/** Selecciona una palabra aleatoria de la lista */
export function seleccionarPalabra(palabras: string[]): string {
  return palabras[Math.floor(Math.random() * palabras.length)]
}

/**
 * Calcula el orden de revelación para una ronda.
 * Ronda 1: orden base.
 * Ronda N: el primer jugador del orden base rota al final, filtrando eliminados.
 */
export function calcularOrdenRonda(
  ordenBase: string[],
  ronda: number,
  eliminadosIds: Set<string>,
): string[] {
  const rotacion = (ronda - 1) % ordenBase.length
  const ordenRotado = [
    ...ordenBase.slice(rotacion),
    ...ordenBase.slice(0, rotacion),
  ]
  return ordenRotado.filter((id) => !eliminadosIds.has(id))
}

/**
 * Verifica si el juego terminó.
 * Retorna: 'equipo' si ganaron los jugadores, 'impostores' si ganaron los impostores, null si continúa.
 */
export function verificarFinDePartida(
  jugadores: Player[],
  asignaciones: Record<string, 'word' | 'impostor'>,
): 'equipo' | 'impostores' | null {
  const activos = jugadores.filter((j) => !j.isEliminated)
  const impostoresActivos = activos.filter((j) => asignaciones[j.id] === 'impostor').length
  const noImpostoresActivos = activos.filter((j) => asignaciones[j.id] === 'word').length

  if (impostoresActivos === 0) return 'equipo'
  if (impostoresActivos >= noImpostoresActivos) return 'impostores'
  return null
}

/** Mezcla un array aleatoriamente (Fisher-Yates) */
export function mezclarArray<T>(array: T[]): T[] {
  const copia = [...array]
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
  }
  return copia
}
