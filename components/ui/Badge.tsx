'use client'

import { HTMLAttributes } from 'react'

type BadgeVariant = 'default' | 'impostor' | 'equipo' | 'acento'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-superficie-alt text-texto-sec border-borde',
  impostor: 'bg-impostor/20 text-impostor border-impostor/30',
  equipo: 'bg-equipo/20 text-equipo border-equipo/30',
  acento: 'bg-acento/20 text-acento border-acento/30',
}

export default function Badge({ variant = 'default', className = '', children, ...props }: BadgeProps) {
  return (
    <span
      className={`
        inline-flex items-center px-3 py-1 text-sm font-medium
        rounded-full border
        ${variantStyles[variant]}
        ${className}
      `}
      {...props}
    >
      {children}
    </span>
  )
}
