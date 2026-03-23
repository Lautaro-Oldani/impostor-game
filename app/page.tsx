'use client'

import { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Eye, Play, RotateCcw } from 'lucide-react'
import Button from '@/components/ui/Button'
import LoadingScreen from '@/components/ui/LoadingScreen'
import { useGameStore } from '@/store/gameStore'
import { useIsMounted } from '@/hooks/useIsMounted'

export default function Home() {
  const router = useRouter()
  const mounted = useIsMounted()
  const { hayPartidaGuardada, cargarEstado, iniciarSetup } = useGameStore()

  const tienePartida = useMemo(() => {
    if (!mounted) return false
    return hayPartidaGuardada()
  }, [mounted, hayPartidaGuardada])

  const handleNuevaPartida = () => {
    iniciarSetup()
    router.push('/setup')
  }

  const handleContinuar = () => {
    const exito = cargarEstado()
    if (!exito) return

    const { phase } = useGameStore.getState()
    const rutas: Record<string, string> = {
      setup: '/setup',
      revealing: '/reveal',
      playing: '/result',
      elimination: '/result',
      gameover: '/result',
    }
    router.push(rutas[phase] ?? '/setup')
  }

  if (!mounted) return <LoadingScreen />

  return (
    <main className="flex-1 flex flex-col items-center justify-center px-6 animate-fade-in">
      <div className="flex flex-col items-center gap-8 w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center gap-3">
          <div className="w-20 h-20 rounded-2xl bg-acento/20 flex items-center justify-center">
            <Eye className="w-10 h-10 text-acento" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight">El Impostor</h1>
          <p className="text-texto-sec text-center text-base">
            Descubrí quién no tiene la palabra. ¿Podés pasar desapercibido?
          </p>
        </div>

        {/* Acciones */}
        <div className="flex flex-col gap-3 w-full">
          <Button size="lg" fullWidth onClick={handleNuevaPartida}>
            <Play className="w-5 h-5" />
            Nueva partida
          </Button>

          {tienePartida && (
            <Button size="lg" variant="secondary" fullWidth onClick={handleContinuar}>
              <RotateCcw className="w-5 h-5" />
              Continuar última sesión
            </Button>
          )}
        </div>
      </div>
    </main>
  )
}
