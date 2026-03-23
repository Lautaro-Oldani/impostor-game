export type Player = {
  id: string
  name: string
  isEliminated: boolean
}

export type Category = {
  id: string
  name: string
  words: string[]
  isCustom: boolean
}

export type GameConfig = {
  players: Player[]
  category: Category
  impostorCount: number
  currentRound: number
  maxRounds: number
  roundOrder: string[]
  baseOrder: string[]
  revealOnElimination: boolean
}

export type RoundState = {
  word: string
  assignments: Record<string, 'word' | 'impostor'>
  currentRevealIndex: number
  phase: 'revealing' | 'playing' | 'elimination'
}

export type GamePhase = 'home' | 'setup' | 'revealing' | 'playing' | 'elimination' | 'gameover'

export type GameState = {
  config: GameConfig | null
  round: RoundState | null
  eliminatedHistory: string[][]
  phase: GamePhase
}
