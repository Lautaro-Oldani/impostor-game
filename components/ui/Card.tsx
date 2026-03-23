'use client'

import { HTMLAttributes, forwardRef } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  selected?: boolean
  interactive?: boolean
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ selected = false, interactive = false, className = '', children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={`
          bg-superficie border rounded-xl p-4
          transition-all duration-150 ease-out
          ${selected ? 'border-acento bg-acento/10' : 'border-borde'}
          ${interactive ? 'cursor-pointer hover:border-acento/50 hover:bg-superficie-alt active:scale-[0.98]' : ''}
          ${className}
        `}
        {...props}
      >
        {children}
      </div>
    )
  },
)

Card.displayName = 'Card'
export default Card
