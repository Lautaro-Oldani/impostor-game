'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { UserX, Target, Skull, Trophy, RotateCcw, Home, ArrowRight, HelpCircle } from 'lucide-react'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Card from '@/components/ui/Card'
import LoadingScreen from '@/components/ui/LoadingScreen'
import { useGameStore } from '@/store/gameStore'
import { useIsMounted } from '@/hooks/useIsMounted'

// --- Game Over ---

function PantallaGameOver({
  ganador,
  config,
  round,
  onRevancha,
  onNuevaPartida,
}: {
  ganador: 'equipo' | 'impostores'
  config: NonNullable<ReturnType<typeof useGameStore.getState>['config']>
  round: NonNullable<ReturnType<typeof useGameStore.getState>['round']>
  onRevancha: () => void
  onNuevaPartida: () => void
}) {
  const ganoEquipo = ganador === 'equipo'

  return (
    <main className="flex-1 flex flex-col items-center justify-center px-6 animate-fade-in min-h-dvh">
      <div className="flex flex-col items-center gap-6 w-full max-w-sm text-center">
        <div className={`w-24 h-24 rounded-full flex items-center justify-center animate-scale-in ${
          ganoEquipo ? 'bg-equipo/20' : 'bg-impostor/20'
        }`}>
          <Trophy className={`w-12 h-12 ${ganoEquipo ? 'text-equipo' : 'text-impostor'}`} />
        </div>

        <h1 className="text-3xl font-bold">
          {ganoEquipo ? '¡El equipo ganó!' : '¡Los impostores ganaron!'}
        </h1>
        <p className="text-texto-sec">
          {ganoEquipo
            ? 'Todos los impostores fueron descubiertos.'
            : 'Los impostores lograron pasar desapercibidos.'}
        </p>

        <div className="w-full bg-superficie border border-borde rounded-xl p-4 flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-texto-sec uppercase tracking-wider mb-1">Roles</h3>
          {config.players.map((j) => (
            <div key={j.id} className="flex items-center justify-between py-1.5">
              <span className={`font-medium ${j.isEliminated ? 'line-through text-texto-sec' : ''}`}>
                {j.name}
              </span>
              <Badge variant={round.assignments[j.id] === 'impostor' ? 'impostor' : 'equipo'}>
                {round.assignments[j.id] === 'impostor' ? 'Impostor' : round.word}
              </Badge>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3 w-full pt-2">
          <Button size="lg" fullWidth onClick={onRevancha}>
            <RotateCcw className="w-5 h-5" />
            Jugar de nuevo
          </Button>
          <Button size="lg" variant="secondary" fullWidth onClick={onNuevaPartida}>
            <Home className="w-5 h-5" />
            Nueva partida
          </Button>
        </div>
      </div>
    </main>
  )
}

// --- Resultado de expulsión ---

function PantallaResultado({
  jugadorNombre,
  eraImpostor,
  revealOnElimination,
  onSiguienteRonda,
}: {
  jugadorNombre: string
  eraImpostor: boolean
  revealOnElimination: boolean
  onSiguienteRonda: () => void
}) {
  if (!revealOnElimination) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center px-6 animate-fade-in min-h-dvh">
        <div className="flex flex-col items-center gap-6 w-full max-w-sm text-center">
          <div className="w-24 h-24 rounded-full flex items-center justify-center animate-scale-in bg-superficie-alt border border-borde">
            <HelpCircle className="w-12 h-12 text-texto-sec" />
          </div>
          <h1 className="text-2xl font-bold">{jugadorNombre} fue expulsado</h1>
          <p className="text-texto-sec text-sm">
            ¿Era impostor o inocente? Lo sabrán al final de la partida...
          </p>
          <Button size="lg" fullWidth onClick={onSiguienteRonda}>
            Siguiente ronda
            <ArrowRight className="w-5 h-5" />
          </Button>
        </div>
      </main>
    )
  }

  return (
    <main className="flex-1 flex flex-col items-center justify-center px-6 animate-fade-in min-h-dvh">
      <div className="flex flex-col items-center gap-6 w-full max-w-sm text-center">
        <div className={`w-24 h-24 rounded-full flex items-center justify-center animate-scale-in ${
          eraImpostor ? 'bg-equipo/20' : 'bg-impostor/20'
        }`}>
          {eraImpostor ? (
            <Target className="w-12 h-12 text-equipo" />
          ) : (
            <Skull className="w-12 h-12 text-impostor" />
          )}
        </div>
        <h1 className={`text-2xl font-bold ${eraImpostor ? 'text-equipo' : 'text-impostor'}`}>
          {eraImpostor
            ? `¡Correcto! ${jugadorNombre} era impostor`
            : `¡Equivocados! ${jugadorNombre} era inocente`}
        </h1>
        <Button size="lg" fullWidth onClick={onSiguienteRonda}>
          Siguiente ronda
          <ArrowRight className="w-5 h-5" />
        </Button>
      </div>
    </main>
  )
}

// --- Componente principal ---

export default function ResultPage() {
  const router = useRouter()
  const mounted = useIsMounted()
  const {
    config,
    round,
    phase,
    expulsarJugador,
    siguienteRonda,
    reiniciarMismaConfig,
    volverAlInicio,
    cargarEstado,
  } = useGameStore()

  const [seleccionadoId, setSeleccionadoId] = useState<string | null>(null)
  const [resultado, setResultado] = useState<{ nombre: string; eraImpostor: boolean } | null>(null)
  const [ganador, setGanador] = useState<'equipo' | 'impostores' | null>(null)
  const [navegando, setNavegando] = useState(false)

  useEffect(() => {
    if (!mounted) return
    if (!config || !round) {
      const exito = cargarEstado()
      if (!exito) { router.push('/'); return }
    }
  }, [mounted, config, round, cargarEstado, router])

  useEffect(() => {
    if (!mounted || !config || !round) return
    if (phase === 'gameover') {
      const activos = config.players.filter((j) => !j.isEliminated)
      const imp = activos.filter((j) => round.assignments[j.id] === 'impostor').length
      setGanador(imp === 0 ? 'equipo' : 'impostores')
    }
  }, [mounted, config, round, phase])

  const jugadoresActivos = useMemo(
    () => config?.players.filter((j) => !j.isEliminated) ?? [],
    [config],
  )

  const handleExpulsar = () => {
    if (!seleccionadoId || !config || !round) return
    const jugador = config.players.find((j) => j.id === seleccionadoId)
    if (!jugador) return

    const eraImpostor = round.assignments[seleccionadoId] === 'impostor'
    setResultado({ nombre: jugador.name, eraImpostor })

    const gameResult = expulsarJugador(seleccionadoId)
    if (gameResult === 'equipo' || gameResult === 'impostores') {
      setGanador(gameResult)
    }
  }

  const handleSiguienteRonda = () => {
    setResultado(null)
    setSeleccionadoId(null)
    siguienteRonda()
    router.push('/reveal')
  }

  const handleRevancha = () => {
    setNavegando(true)
    reiniciarMismaConfig()
    router.push('/reveal')
  }

  const handleNuevaPartida = () => {
    setNavegando(true)
    volverAlInicio()
    router.push('/')
  }

  if (!mounted || !config || !round) {
    return <LoadingScreen mensaje="Cargando partida..." />
  }

  if (navegando) {
    return <LoadingScreen mensaje="Preparando nueva partida..." />
  }

  // Game over
  if (phase === 'gameover' || ganador) {
    return (
      <PantallaGameOver
        ganador={ganador ?? 'equipo'}
        config={config}
        round={round}
        onRevancha={handleRevancha}
        onNuevaPartida={handleNuevaPartida}
      />
    )
  }

  // Resultado de expulsión
  if (resultado) {
    return (
      <PantallaResultado
        jugadorNombre={resultado.nombre}
        eraImpostor={resultado.eraImpostor}
        revealOnElimination={config.revealOnElimination}
        onSiguienteRonda={handleSiguienteRonda}
      />
    )
  }

  // Selección — ¿a quién expulsaron?
  const jugadorSeleccionado = seleccionadoId
    ? config.players.find((j) => j.id === seleccionadoId)
    : null

  return (
    <main className="flex-1 flex flex-col min-h-dvh">
      <div className="px-6 pt-6 pb-2">
        <Badge variant="acento">Ronda {config.currentRound} de {config.maxRounds}</Badge>
      </div>

      <div className="flex-1 px-6 py-4 flex flex-col gap-4 animate-fade-in">
        <div className="flex items-center gap-3">
          <UserX className="w-6 h-6 text-impostor" />
          <h1 className="text-2xl font-bold">¿A quién expulsaron?</h1>
        </div>
        <p className="text-texto-sec text-sm">
          Seleccioná al jugador que el grupo decidió eliminar.
        </p>

        <div className="flex flex-col gap-2">
          {jugadoresActivos.map((jugador) => (
            <Card
              key={jugador.id}
              interactive
              selected={seleccionadoId === jugador.id}
              onClick={() => setSeleccionadoId(jugador.id)}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    seleccionadoId === jugador.id
                      ? 'bg-acento text-white'
                      : 'bg-superficie-alt text-texto-sec'
                  }`}
                  aria-hidden="true"
                >
                  {jugador.name.charAt(0).toUpperCase()}
                </div>
                <span className="font-medium">{jugador.name}</span>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <div className="px-6 py-4 pb-8">
        <Button
          size="lg"
          variant="danger"
          fullWidth
          onClick={handleExpulsar}
          disabled={!seleccionadoId}
        >
          <UserX className="w-5 h-5" />
          {jugadorSeleccionado ? `Expulsar a ${jugadorSeleccionado.name}` : 'Seleccioná un jugador'}
        </Button>
      </div>
    </main>
  )
}
