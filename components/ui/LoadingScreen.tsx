'use client'

import { Loader2 } from 'lucide-react'

interface LoadingScreenProps {
  mensaje?: string
}

export default function LoadingScreen({ mensaje = 'Cargando...' }: LoadingScreenProps) {
  return (
    <main className="flex-1 flex flex-col items-center justify-center px-6 min-h-dvh">
      <div className="flex flex-col items-center gap-4 animate-fade-in">
        <Loader2 className="w-8 h-8 text-acento animate-spin" />
        <p className="text-texto-sec text-sm">{mensaje}</p>
      </div>
    </main>
  )
}
