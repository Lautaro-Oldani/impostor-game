'use client'

import { useMemo, useCallback } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, Shuffle } from 'lucide-react'
import { Player } from '@/types'
import Button from '@/components/ui/Button'
import { mezclarArray } from '@/lib/gameLogic'

interface SortableItemProps {
  player: Player
  index: number
}

function SortableItem({ player, index }: SortableItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: player.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        flex items-center justify-between bg-superficie border border-borde rounded-xl px-4 py-3
        transition-colors
        ${isDragging ? 'opacity-50 border-acento z-10' : ''}
      `}
    >
      <div className="flex items-center gap-3">
        <span className="w-6 h-6 rounded-full bg-acento/20 text-acento text-xs font-bold flex items-center justify-center">
          {index + 1}
        </span>
        <span className="font-medium">{player.name}</span>
      </div>
      <button
        {...attributes}
        {...listeners}
        aria-label={`Reordenar ${player.name}`}
        className="text-texto-sec hover:text-texto p-1 cursor-grab active:cursor-grabbing touch-none"
      >
        <GripVertical className="w-5 h-5" />
      </button>
    </div>
  )
}

interface OrderSelectorProps {
  players: Player[]
  order: string[]
  onOrderChange: (order: string[]) => void
}

export default function OrderSelector({ players, order, onOrderChange }: OrderSelectorProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const jugadoresOrdenados = useMemo(
    () => order.map((id) => players.find((p) => p.id === id)!).filter(Boolean),
    [order, players],
  )

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      const oldIndex = order.indexOf(active.id as string)
      const newIndex = order.indexOf(over.id as string)
      onOrderChange(arrayMove(order, oldIndex, newIndex))
    }
  }, [order, onOrderChange])

  const handleShuffle = useCallback(() => {
    onOrderChange(mezclarArray(order))
  }, [order, onOrderChange])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Orden de revelación</h2>
        <Button variant="ghost" size="sm" onClick={handleShuffle}>
          <Shuffle className="w-4 h-4" />
          Aleatorio
        </Button>
      </div>

      <p className="text-sm text-texto-sec">
        Arrastrá o usá el teclado para definir quién ve su rol primero.
      </p>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={order} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-2">
            {jugadoresOrdenados.map((player, i) => (
              <SortableItem key={player.id} player={player} index={i} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  )
}
