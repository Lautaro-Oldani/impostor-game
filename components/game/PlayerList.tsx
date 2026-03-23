'use client'

import { useState } from 'react'
import { UserPlus, X, Minus, Plus, EyeOff, Eye } from 'lucide-react'
import { Player } from '@/types'
import Button from '@/components/ui/Button'

interface PlayerListProps {
  players: Player[]
  onPlayersChange: (players: Player[]) => void
  impostorCount: number
  onImpostorCountChange: (count: number) => void
  revealOnElimination: boolean
  onRevealOnEliminationChange: (reveal: boolean) => void
}

export default function PlayerList({
  players,
  onPlayersChange,
  impostorCount,
  onImpostorCountChange,
  revealOnElimination,
  onRevealOnEliminationChange,
}: PlayerListProps) {
  const [inputNombre, setInputNombre] = useState('')

  const maxImpostores = Math.floor(players.length / 3)
  const puedeAgregar = players.length < 12
  const rondasTotales = impostorCount + 1

  const handleAgregar = () => {
    const nombre = inputNombre.trim()
    if (nombre && players.length < 12) {
      const nuevo: Player = {
        id: `player-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: nombre,
        isEliminated: false,
      }
      const nuevos = [...players, nuevo]
      onPlayersChange(nuevos)
      setInputNombre('')

      const nuevoMax = Math.floor(nuevos.length / 3)
      if (impostorCount > nuevoMax) {
        onImpostorCountChange(Math.max(1, nuevoMax))
      }
    }
  }

  const handleEliminar = (id: string) => {
    const nuevos = players.filter((p) => p.id !== id)
    onPlayersChange(nuevos)

    const nuevoMax = Math.floor(nuevos.length / 3)
    if (impostorCount > nuevoMax) {
      onImpostorCountChange(Math.max(1, nuevoMax))
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold">Agregar jugadores</h2>

      {/* Input */}
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Nombre del jugador"
          value={inputNombre}
          onChange={(e) => setInputNombre(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAgregar()}
          maxLength={20}
          className="flex-1 bg-superficie border border-borde rounded-lg px-4 py-2.5 text-texto placeholder:text-texto-sec/50 focus:outline-none focus:border-acento transition-colors"
        />
        <Button onClick={handleAgregar} disabled={!inputNombre.trim() || !puedeAgregar}>
          <UserPlus className="w-5 h-5" />
        </Button>
      </div>

      {/* Lista */}
      {players.length > 0 && (
        <div className="flex flex-col gap-2">
          {players.map((player, i) => (
            <div
              key={player.id}
              className="flex items-center justify-between bg-superficie border border-borde rounded-xl px-4 py-3 animate-fade-in"
            >
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-acento/20 text-acento text-xs font-bold flex items-center justify-center">
                  {i + 1}
                </span>
                <span className="font-medium">{player.name}</span>
              </div>
              <button
                onClick={() => handleEliminar(player.id)}
                aria-label={`Eliminar a ${player.name}`}
                className="text-texto-sec hover:text-impostor transition-colors p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <p className="text-sm text-texto-sec">
        {players.length}/12 jugadores (mínimo 3)
      </p>

      {/* Selector de impostores */}
      {players.length >= 3 && (
        <div className="flex flex-col gap-3">
          <div className="bg-superficie border border-borde rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="font-medium text-sm">Impostores</p>
              <p className="text-xs text-texto-sec">
                Máximo {maxImpostores} · {rondasTotales} {rondasTotales === 1 ? 'ronda' : 'rondas'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => onImpostorCountChange(Math.max(1, impostorCount - 1))}
                disabled={impostorCount <= 1}
                className="w-8 h-8 rounded-lg bg-superficie-alt border border-borde flex items-center justify-center text-texto-sec hover:text-texto disabled:opacity-40 transition-all"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-lg font-bold text-impostor w-6 text-center">{impostorCount}</span>
              <button
                onClick={() => onImpostorCountChange(Math.min(maxImpostores, impostorCount + 1))}
                disabled={impostorCount >= maxImpostores}
                className="w-8 h-8 rounded-lg bg-superficie-alt border border-borde flex items-center justify-center text-texto-sec hover:text-texto disabled:opacity-40 transition-all"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Toggle expulsión anónima */}
          <button
            onClick={() => onRevealOnEliminationChange(!revealOnElimination)}
            className="bg-superficie border border-borde rounded-xl p-4 flex items-center justify-between w-full text-left transition-all hover:border-acento/50"
          >
            <div className="flex items-center gap-3">
              {revealOnElimination ? (
                <Eye className="w-5 h-5 text-acento shrink-0" />
              ) : (
                <EyeOff className="w-5 h-5 text-texto-sec shrink-0" />
              )}
              <div>
                <p className="font-medium text-sm">
                  {revealOnElimination ? 'Expulsión revelada' : 'Expulsión anónima'}
                </p>
                <p className="text-xs text-texto-sec">
                  {revealOnElimination
                    ? 'Se muestra si el expulsado era impostor'
                    : 'No se revela el rol hasta el final'}
                </p>
              </div>
            </div>
            <div
              className={`w-11 h-6 rounded-full relative transition-colors ${
                revealOnElimination ? 'bg-acento' : 'bg-superficie-alt border border-borde'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform ${
                  revealOnElimination ? 'translate-x-5' : 'translate-x-0.5'
                }`}
              />
            </div>
          </button>
        </div>
      )}
    </div>
  )
}
