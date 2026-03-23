'use client'

import { useState, useEffect } from 'react'

/**
 * Hook para evitar problemas de hidratación en componentes client-side.
 * Retorna true solo después del primer render en el cliente.
 */
export function useIsMounted(): boolean {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return mounted
}
