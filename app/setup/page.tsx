'use client'

import { useState, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, Check, Users, LayoutGrid, ListOrdered } from 'lucide-react'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import LoadingScreen from '@/components/ui/LoadingScreen'
import CategorySelector from '@/components/game/CategorySelector'
import PlayerList from '@/components/game/PlayerList'
import OrderSelector from '@/components/game/OrderSelector'
import { useGameStore } from '@/store/gameStore'
import { useIsMounted } from '@/hooks/useIsMounted'
import { Player, Category } from '@/types'

const PASOS = [
  { id: 1, label: 'Categoría', icon: LayoutGrid },
  { id: 2, label: 'Jugadores', icon: Users },
  { id: 3, label: 'Orden', icon: ListOrdered },
] as const

export default function SetupPage() {
  const router = useRouter()
  const mounted = useIsMounted()
  const {
    config,
    setCategoria,
    setJugadores,
    setCantidadImpostores,
    setOrdenBase,
    setRevealOnElimination,
    iniciarPartida,
  } = useGameStore()

  const [paso, setPaso] = useState(1)
  const [categoriaLocal, setCategoriaLocal] = useState<Category | null>(config?.category ?? null)
  const [jugadoresLocal, setJugadoresLocal] = useState<Player[]>(config?.players ?? [])
  const [impostoresLocal, setImpostoresLocal] = useState(config?.impostorCount ?? 1)
  const [revealLocal, setRevealLocal] = useState(config?.revealOnElimination ?? true)
  const [ordenLocal, setOrdenLocal] = useState<string[]>(config?.baseOrder ?? [])

  // Sincronizar orden cuando cambian jugadores
  const handleJugadoresChange = useCallback((nuevosJugadores: Player[]) => {
    setJugadoresLocal(nuevosJugadores)

    const idsJugadores = nuevosJugadores.map((j) => j.id)
    setOrdenLocal((prev) => {
      const filtrado = prev.filter((id) => idsJugadores.includes(id))
      const nuevos = idsJugadores.filter((id) => !filtrado.includes(id))
      return [...filtrado, ...nuevos]
    })
  }, [])

  const puedeAvanzar = useMemo(() => {
    switch (paso) {
      case 1: return categoriaLocal !== null
      case 2: return jugadoresLocal.length >= 3
      case 3: return ordenLocal.length >= 3
      default: return false
    }
  }, [paso, categoriaLocal, jugadoresLocal.length, ordenLocal.length])

  const handleSiguiente = () => {
    if (paso < 3) {
      if (paso === 1 && categoriaLocal) setCategoria(categoriaLocal)
      if (paso === 2) {
        setJugadores(jugadoresLocal)
        setCantidadImpostores(impostoresLocal)
        setRevealOnElimination(revealLocal)
      }
      setPaso(paso + 1)
    }
  }

  const handleIniciar = () => {
    if (categoriaLocal) setCategoria(categoriaLocal)
    setJugadores(jugadoresLocal)
    setCantidadImpostores(impostoresLocal)
    setRevealOnElimination(revealLocal)
    setOrdenBase(ordenLocal)
    iniciarPartida()
    router.push('/reveal')
  }

  if (!mounted) return <LoadingScreen />

  return (
    <main className="flex-1 flex flex-col min-h-dvh">
      {/* Header */}
      <div className="px-4 pt-4 pb-2">
        <button
          onClick={() => (paso > 1 ? setPaso(paso - 1) : router.push('/'))}
          className="flex items-center gap-2 text-texto-sec hover:text-texto transition-colors"
          aria-label={paso > 1 ? 'Volver al paso anterior' : 'Volver al inicio'}
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="text-sm">{paso > 1 ? 'Atrás' : 'Inicio'}</span>
        </button>
      </div>

      {/* Stepper */}
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {PASOS.map((p, i) => (
            <div key={p.id} className="flex items-center gap-2">
              <div
                className={`
                  w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all
                  ${paso >= p.id ? 'bg-acento text-white' : 'bg-superficie-alt text-texto-sec border border-borde'}
                  ${paso === p.id ? 'ring-2 ring-acento/30' : ''}
                `}
              >
                {paso > p.id ? <Check className="w-4 h-4" /> : p.id}
              </div>
              <span className={`text-sm hidden sm:inline ${paso >= p.id ? 'text-texto' : 'text-texto-sec'}`}>
                {p.label}
              </span>
              {i < PASOS.length - 1 && (
                <div className={`w-8 sm:w-12 h-0.5 mx-1 ${paso > p.id ? 'bg-acento' : 'bg-borde'}`} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Contenido del paso */}
      <div className="flex-1 px-6 py-4 animate-fade-in" key={paso}>
        {paso === 1 && (
          <CategorySelector selected={categoriaLocal} onSelect={setCategoriaLocal} />
        )}

        {paso === 2 && (
          <PlayerList
            players={jugadoresLocal}
            onPlayersChange={handleJugadoresChange}
            impostorCount={impostoresLocal}
            onImpostorCountChange={setImpostoresLocal}
            revealOnElimination={revealLocal}
            onRevealOnEliminationChange={setRevealLocal}
          />
        )}

        {paso === 3 && (
          <div className="flex flex-col gap-6">
            <OrderSelector
              players={jugadoresLocal}
              order={ordenLocal}
              onOrderChange={setOrdenLocal}
            />

            {/* Resumen */}
            <div className="bg-superficie border border-borde rounded-xl p-4 flex flex-col gap-3">
              <h3 className="font-semibold text-sm text-texto-sec uppercase tracking-wider">Resumen</h3>
              <div className="flex flex-wrap gap-2">
                <Badge variant="acento">{categoriaLocal?.name}</Badge>
                <Badge>{jugadoresLocal.length} jugadores</Badge>
                <Badge variant="impostor">
                  {impostoresLocal} {impostoresLocal === 1 ? 'impostor' : 'impostores'}
                </Badge>
                <Badge>{impostoresLocal + 1} rondas</Badge>
                <Badge>{revealLocal ? 'Expulsión revelada' : 'Expulsión anónima'}</Badge>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer con botón */}
      <div className="px-6 py-4 pb-8">
        {paso < 3 ? (
          <Button size="lg" fullWidth onClick={handleSiguiente} disabled={!puedeAvanzar}>
            Siguiente
            <ArrowRight className="w-5 h-5" />
          </Button>
        ) : (
          <Button size="lg" fullWidth onClick={handleIniciar} disabled={!puedeAvanzar}>
            Iniciar partida
          </Button>
        )}
      </div>
    </main>
  )
}
