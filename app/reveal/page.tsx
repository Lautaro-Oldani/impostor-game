'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, ChevronRight, MessageCircle, Play, Users } from 'lucide-react'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import LoadingScreen from '@/components/ui/LoadingScreen'
import { useGameStore } from '@/store/gameStore'
import { useIsMounted } from '@/hooks/useIsMounted'

export default function RevealPage() {
  const router = useRouter()
  const mounted = useIsMounted()
  const { config, round, phase, avanzarRevelacion, comenzarDiscusion, cargarEstado } = useGameStore()
  const [mostrandoRol, setMostrandoRol] = useState(false)

  useEffect(() => {
    if (!mounted) return
    if (!config || !round) {
      const exito = cargarEstado()
      if (!exito) router.push('/')
    }
  }, [mounted, config, round, cargarEstado, router])

  // Ronda 2+: el store ya setea phase='playing', ir directo a /result
  useEffect(() => {
    if (!mounted || !config) return
    if (config.currentRound > 1 && phase === 'playing') {
      router.push('/result')
    }
  }, [mounted, config, phase, router])

  const datos = useMemo(() => {
    if (!config || !round) return null
    const activos = config.roundOrder
    const idx = round.currentRevealIndex
    const todosRevelaron = idx >= activos.length
    const jugadorId = todosRevelaron ? null : activos[idx]
    const jugador = jugadorId ? config.players.find((j) => j.id === jugadorId) ?? null : null
    return {
      activos,
      idx,
      todosRevelaron,
      jugadorId,
      jugador,
      esImpostor: jugadorId ? round.assignments[jugadorId] === 'impostor' : false,
    }
  }, [config, round])

  const handleVerRol = () => setMostrandoRol(true)

  const handlePasar = () => {
    setMostrandoRol(false)
    avanzarRevelacion()
  }

  const handleIrAJugar = () => {
    comenzarDiscusion()
    router.push('/result')
  }

  if (!mounted || !config || !round || !datos) {
    return <LoadingScreen mensaje="Preparando ronda..." />
  }

  // Ronda 2+: pantalla de discusión (el store manda playing, el useEffect redirige)
  // Esto es un fallback en caso de que el redirect no haya ocurrido aún
  if (config.currentRound > 1) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center px-6 animate-fade-in min-h-dvh">
        <div className="flex flex-col items-center gap-6 w-full max-w-sm text-center">
          <div className="w-20 h-20 rounded-full bg-acento/20 flex items-center justify-center">
            <MessageCircle className="w-10 h-10 text-acento" />
          </div>
          <Badge variant="acento">Ronda {config.currentRound} de {config.maxRounds}</Badge>
          <h1 className="text-2xl font-bold">Nueva ronda de debate</h1>
          <p className="text-texto-sec">
            Los impostores ya saben más. ¡Ojo con lo que dicen!
          </p>
          <div className="w-full bg-superficie border border-borde rounded-xl p-3">
            <div className="flex items-center gap-2 text-sm text-texto-sec">
              <Users className="w-4 h-4 shrink-0" />
              <span>{config.players.filter((j) => !j.isEliminated).length} jugadores activos</span>
            </div>
          </div>
          <Button size="lg" fullWidth onClick={handleIrAJugar}>
            <Play className="w-5 h-5" />
            Discutir y votar
          </Button>
        </div>
      </main>
    )
  }

  const { activos, idx, todosRevelaron, jugador, esImpostor } = datos

  // Todos revelaron — transición a discusión
  if (todosRevelaron) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center px-6 animate-fade-in">
        <div className="flex flex-col items-center gap-6 w-full max-w-sm text-center">
          <div className="w-16 h-16 rounded-full bg-equipo/20 flex items-center justify-center">
            <Eye className="w-8 h-8 text-equipo" />
          </div>
          <h1 className="text-2xl font-bold">Todos vieron su rol</h1>
          <p className="text-texto-sec">
            Es hora de discutir. Describí la palabra sin decirla directamente. ¡Descubran al impostor!
          </p>
          <Button size="lg" fullWidth onClick={handleIrAJugar}>
            <Play className="w-5 h-5" />
            ¡A jugar!
          </Button>
        </div>
      </main>
    )
  }

  // Revelación de cartas 1 a 1 (solo ronda 1)
  return (
    <main className="flex-1 flex flex-col min-h-dvh">
      <div className="px-6 pt-6 pb-2">
        <div className="flex items-center justify-between mb-3">
          <Badge variant="acento">Ronda {config.currentRound} de {config.maxRounds}</Badge>
          <span className="text-sm text-texto-sec">
            {idx + 1} de {activos.length} jugadores
          </span>
        </div>
        <ProgressDots total={activos.length} current={idx} />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6" key={datos.jugadorId}>
        {!mostrandoRol ? (
          <div className="flex flex-col items-center gap-8 w-full max-w-sm text-center animate-fade-in">
            <div className="w-20 h-20 rounded-2xl bg-superficie border border-borde flex items-center justify-center">
              <EyeOff className="w-10 h-10 text-texto-sec" />
            </div>
            <div>
              <p className="text-texto-sec text-sm mb-2">Turno de</p>
              <h1 className="text-3xl font-bold">{jugador?.name}</h1>
            </div>
            <p className="text-texto-sec text-sm">
              Asegurate de que solo {jugador?.name} esté mirando la pantalla.
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-6 w-full max-w-sm text-center animate-flip-in">
            {esImpostor ? (
              <>
                <div className="w-24 h-24 rounded-2xl bg-impostor/20 border-2 border-impostor/40 flex items-center justify-center">
                  <Eye className="w-12 h-12 text-impostor" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold text-impostor mb-2">IMPOSTOR</h1>
                  <p className="text-texto-sec">Solo sabés la categoría:</p>
                  <p className="text-lg font-semibold text-texto mt-1">{config.category.name}</p>
                </div>
              </>
            ) : (
              <>
                <div className="w-24 h-24 rounded-2xl bg-equipo/20 border-2 border-equipo/40 flex items-center justify-center">
                  <Eye className="w-12 h-12 text-equipo" />
                </div>
                <div>
                  <p className="text-texto-sec text-sm mb-1">Tu palabra es</p>
                  <h1 className="text-4xl font-bold text-equipo mb-2">{round.word}</h1>
                  <p className="text-equipo/80 text-sm font-medium">Sos del equipo</p>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <div className="px-6 py-4 pb-8">
        {!mostrandoRol ? (
          <Button size="lg" fullWidth onClick={handleVerRol}>
            <Eye className="w-5 h-5" />
            Ver mi rol
          </Button>
        ) : (
          <Button size="lg" variant="secondary" fullWidth onClick={handlePasar}>
            Listo, pasar el celu
            <ChevronRight className="w-5 h-5" />
          </Button>
        )}
      </div>
    </main>
  )
}

function ProgressDots({ total, current }: { total: number; current: number }) {
  return (
    <div className="flex gap-1.5" role="progressbar" aria-valuenow={current + 1} aria-valuemax={total}>
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`h-1 flex-1 rounded-full transition-all ${
            i < current ? 'bg-acento' : i === current ? 'bg-acento/50' : 'bg-borde'
          }`}
        />
      ))}
    </div>
  )
}
