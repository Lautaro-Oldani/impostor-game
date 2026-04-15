'use client'

import { create } from 'zustand'
import { Player, Category, GameConfig, RoundState, GamePhase } from '@/types'
import { asignarRoles, seleccionarPalabra, calcularOrdenRonda, verificarFinDePartida } from '@/lib/gameLogic'
import { categoriasDefault } from '@/lib/categories'
import {
  guardarEstadoJuego,
  cargarEstadoJuego,
  eliminarEstadoJuego,
  guardarCategoriasPersonalizadas,
  cargarCategoriasPersonalizadas,
} from '@/lib/storage'

function crearConfigDefault(overrides: Partial<GameConfig> = {}): GameConfig {
  return {
    players: [],
    category: categoriasDefault[0],
    impostorCount: 1,
    currentRound: 1,
    maxRounds: 2,
    roundOrder: [],
    baseOrder: [],
    revealOnElimination: true,
    ...overrides,
  }
}

interface GameStore {
  config: GameConfig | null
  round: RoundState | null
  eliminatedHistory: string[][]
  phase: GamePhase
  customCategories: Category[]

  // Setup
  setPhase: (phase: GamePhase) => void
  iniciarSetup: () => void
  setCategoria: (category: Category) => void
  setJugadores: (players: Player[]) => void
  setCantidadImpostores: (count: number) => void
  setOrdenBase: (order: string[]) => void
  setRevealOnElimination: (reveal: boolean) => void

  // Categorías personalizadas
  agregarCategoriaPersonalizada: (category: Category) => void
  editarCategoriaPersonalizada: (id: string, updates: { name?: string; words?: string[] }) => void
  eliminarCategoriaPersonalizada: (id: string) => void
  obtenerTodasLasCategorias: () => Category[]

  // Juego
  iniciarPartida: () => void
  avanzarRevelacion: () => void
  comenzarDiscusion: () => void
  expulsarJugador: (playerId: string) => 'equipo' | 'impostores' | null
  siguienteRonda: () => void
  reiniciarMismaConfig: () => void
  volverAlInicio: () => void

  // Persistencia
  persistir: () => void
  cargarEstado: () => boolean
  hayPartidaGuardada: () => boolean
}

function persistirDesdeGet(get: () => GameStore): void {
  const { config, round, eliminatedHistory, phase } = get()
  guardarEstadoJuego({ config, round, eliminatedHistory, phase })
}

export const useGameStore = create<GameStore>((set, get) => ({
  config: null,
  round: null,
  eliminatedHistory: [],
  phase: 'home',
  customCategories: cargarCategoriasPersonalizadas(),

  setPhase: (phase) => {
    set({ phase })
    persistirDesdeGet(get)
  },

  iniciarSetup: () => {
    set({ phase: 'setup', config: null, round: null, eliminatedHistory: [] })
  },

  setCategoria: (category) => {
    set((state) => ({
      config: state.config
        ? { ...state.config, category }
        : crearConfigDefault({ category }),
    }))
  },

  setJugadores: (players) => {
    set((state) => ({
      config: state.config
        ? { ...state.config, players }
        : crearConfigDefault({ players }),
    }))
  },

  setCantidadImpostores: (count) => {
    set((state) => {
      if (!state.config) return state
      return { config: { ...state.config, impostorCount: count, maxRounds: count + 1 } }
    })
  },

  setOrdenBase: (order) => {
    set((state) => {
      if (!state.config) return state
      return { config: { ...state.config, baseOrder: order, roundOrder: order } }
    })
  },

  setRevealOnElimination: (reveal) => {
    set((state) => ({
      config: state.config
        ? { ...state.config, revealOnElimination: reveal }
        : crearConfigDefault({ revealOnElimination: reveal }),
    }))
  },

  agregarCategoriaPersonalizada: (category) => {
    set((state) => {
      const nuevas = [...state.customCategories, category]
      guardarCategoriasPersonalizadas(nuevas)
      return { customCategories: nuevas }
    })
  },

  editarCategoriaPersonalizada: (id, updates) => {
    set((state) => {
      const nuevas = state.customCategories.map((c) =>
        c.id === id ? { ...c, ...updates } : c,
      )
      guardarCategoriasPersonalizadas(nuevas)
      const nuevaConfig =
        state.config && state.config.category.id === id
          ? { ...state.config, category: { ...state.config.category, ...updates } }
          : state.config
      return { customCategories: nuevas, config: nuevaConfig }
    })
  },

  eliminarCategoriaPersonalizada: (id) => {
    set((state) => {
      const nuevas = state.customCategories.filter((c) => c.id !== id)
      guardarCategoriasPersonalizadas(nuevas)
      return { customCategories: nuevas }
    })
  },

  obtenerTodasLasCategorias: () => {
    const { customCategories } = get()
    return [...customCategories, ...categoriasDefault]
  },

  iniciarPartida: () => {
    const { config } = get()
    if (!config) return

    const jugadoresActivos = config.players.filter((j) => !j.isEliminated)
    const palabra = seleccionarPalabra(config.category.words)
    const asignaciones = asignarRoles(jugadoresActivos, config.impostorCount)

    set({
      round: {
        word: palabra,
        assignments: asignaciones,
        currentRevealIndex: 0,
        phase: 'revealing',
      },
      phase: 'revealing',
      config: { ...config, currentRound: 1, maxRounds: config.impostorCount + 1 },
    })
    persistirDesdeGet(get)
  },

  avanzarRevelacion: () => {
    set((state) => {
      if (!state.round) return state
      return { round: { ...state.round, currentRevealIndex: state.round.currentRevealIndex + 1 } }
    })
    persistirDesdeGet(get)
  },

  comenzarDiscusion: () => {
    set((state) => ({
      round: state.round ? { ...state.round, phase: 'playing' } : null,
      phase: 'playing',
    }))
    persistirDesdeGet(get)
  },

  expulsarJugador: (playerId) => {
    const { config, round, eliminatedHistory } = get()
    if (!config || !round) return null

    const jugadoresActualizados = config.players.map((j) =>
      j.id === playerId ? { ...j, isEliminated: true } : j,
    )

    const nuevoHistorial = [...eliminatedHistory]
    nuevoHistorial.push([playerId])
    const nuevaConfig = { ...config, players: jugadoresActualizados }

    // ¿Todos los impostores eliminados?
    const resultado = verificarFinDePartida(jugadoresActualizados, round.assignments)
    if (resultado) {
      set({ config: nuevaConfig, eliminatedHistory: nuevoHistorial, phase: 'gameover' })
      persistirDesdeGet(get)
      return resultado
    }

    // ¿Se agotaron las rondas?
    if (config.currentRound >= config.maxRounds) {
      set({ config: nuevaConfig, eliminatedHistory: nuevoHistorial, phase: 'gameover' })
      persistirDesdeGet(get)
      return 'impostores'
    }

    set({ config: nuevaConfig, eliminatedHistory: nuevoHistorial, phase: 'elimination' })
    persistirDesdeGet(get)
    return null
  },

  siguienteRonda: () => {
    const { config, round } = get()
    if (!config || !round) return

    const nuevaRonda = config.currentRound + 1
    const eliminadosIds = new Set(
      config.players.filter((j) => j.isEliminated).map((j) => j.id),
    )
    const nuevoOrden = calcularOrdenRonda(config.baseOrder, nuevaRonda, eliminadosIds)

    // Ronda 2+: misma palabra y roles, ir directo a discusión (sin revelar cartas)
    set({
      config: { ...config, currentRound: nuevaRonda, roundOrder: nuevoOrden },
      round: { ...round, currentRevealIndex: 0, phase: 'playing' },
      phase: 'playing',
    })
    persistirDesdeGet(get)
  },

  reiniciarMismaConfig: () => {
    const { config } = get()
    if (!config) return

    const jugadoresReseteados = config.players.map((j) => ({ ...j, isEliminated: false }))
    const palabra = seleccionarPalabra(config.category.words)
    const asignaciones = asignarRoles(jugadoresReseteados, config.impostorCount)

    set({
      config: {
        ...config,
        players: jugadoresReseteados,
        currentRound: 1,
        maxRounds: config.impostorCount + 1,
        roundOrder: config.baseOrder,
      },
      round: {
        word: palabra,
        assignments: asignaciones,
        currentRevealIndex: 0,
        phase: 'revealing',
      },
      eliminatedHistory: [],
      phase: 'revealing',
    })
    persistirDesdeGet(get)
  },

  volverAlInicio: () => {
    set({ config: null, round: null, eliminatedHistory: [], phase: 'home' })
    eliminarEstadoJuego()
  },

  persistir: () => persistirDesdeGet(get),

  cargarEstado: () => {
    const data = cargarEstadoJuego()
    if (!data) return false
    set({
      config: data.config,
      round: data.round,
      eliminatedHistory: data.eliminatedHistory,
      phase: data.phase,
    })
    return true
  },

  hayPartidaGuardada: () => cargarEstadoJuego() !== null,
}))
