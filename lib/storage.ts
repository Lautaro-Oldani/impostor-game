const STORAGE_KEY = 'impostor_game_state'
const CUSTOM_CATEGORIES_KEY = 'impostor_custom_categories'

/** Verifica si estamos en el cliente */
function isClient(): boolean {
  return typeof window !== 'undefined'
}

/** Lee y parsea un valor de localStorage con validación */
function leerStorage<T>(key: string): T | null {
  if (!isClient()) return null
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

/** Escribe un valor serializado en localStorage */
function escribirStorage(key: string, data: unknown): void {
  if (!isClient()) return
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch {
    // localStorage lleno o no disponible
  }
}

/** Elimina un valor de localStorage */
function eliminarStorage(key: string): void {
  if (!isClient()) return
  localStorage.removeItem(key)
}

// --- API pública ---

import { Category } from '@/types'
import { GamePhase } from '@/types'
import { GameConfig, RoundState } from '@/types'

interface EstadoGuardado {
  config: GameConfig | null
  round: RoundState | null
  eliminatedHistory: string[][]
  phase: GamePhase
}

export function guardarEstadoJuego(estado: EstadoGuardado): void {
  escribirStorage(STORAGE_KEY, estado)
}

export function cargarEstadoJuego(): EstadoGuardado | null {
  const data = leerStorage<EstadoGuardado>(STORAGE_KEY)
  if (data && data.config && data.phase !== 'home') {
    return data
  }
  return null
}

export function eliminarEstadoJuego(): void {
  eliminarStorage(STORAGE_KEY)
}

export function guardarCategoriasPersonalizadas(categorias: Category[]): void {
  escribirStorage(CUSTOM_CATEGORIES_KEY, categorias)
}

export function cargarCategoriasPersonalizadas(): Category[] {
  return leerStorage<Category[]>(CUSTOM_CATEGORIES_KEY) ?? []
}
