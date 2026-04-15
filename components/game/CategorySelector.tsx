'use client'

import { useState } from 'react'
import { Plus, X, Trash2, Pencil } from 'lucide-react'
import { Category } from '@/types'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import { useGameStore } from '@/store/gameStore'

interface CategorySelectorProps {
  selected: Category | null
  onSelect: (category: Category) => void
}

export default function CategorySelector({ selected, onSelect }: CategorySelectorProps) {
  const {
    obtenerTodasLasCategorias,
    agregarCategoriaPersonalizada,
    editarCategoriaPersonalizada,
    eliminarCategoriaPersonalizada,
  } = useGameStore()
  const categorias = obtenerTodasLasCategorias()

  const [creando, setCreando] = useState(false)
  const [editandoId, setEditandoId] = useState<string | null>(null)
  const [nuevoNombre, setNuevoNombre] = useState('')
  const [nuevasPalabras, setNuevasPalabras] = useState<string[]>([])
  const [inputPalabra, setInputPalabra] = useState('')

  const modoEdicion = editandoId !== null
  const formularioAbierto = creando || modoEdicion

  const resetForm = () => {
    setCreando(false)
    setEditandoId(null)
    setNuevoNombre('')
    setNuevasPalabras([])
    setInputPalabra('')
  }

  const handleAgregarPalabra = () => {
    const palabra = inputPalabra.trim()
    if (palabra && !nuevasPalabras.includes(palabra)) {
      setNuevasPalabras([...nuevasPalabras, palabra])
      setInputPalabra('')
    }
  }

  const handleIniciarEdicion = (cat: Category) => {
    setCreando(false)
    setEditandoId(cat.id)
    setNuevoNombre(cat.name)
    setNuevasPalabras([...cat.words])
    setInputPalabra('')
  }

  const handleGuardar = () => {
    if (!nuevoNombre.trim() || nuevasPalabras.length < 10) return

    if (modoEdicion && editandoId) {
      editarCategoriaPersonalizada(editandoId, {
        name: nuevoNombre.trim(),
        words: nuevasPalabras,
      })
      if (selected?.id === editandoId) {
        onSelect({ ...selected, name: nuevoNombre.trim(), words: nuevasPalabras })
      }
    } else {
      const nueva: Category = {
        id: `custom-${Date.now()}`,
        name: nuevoNombre.trim(),
        words: nuevasPalabras,
        isCustom: true,
      }
      agregarCategoriaPersonalizada(nueva)
      onSelect(nueva)
    }
    resetForm()
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold">Elegí una categoría</h2>

      <div className="grid grid-cols-2 gap-3">
        {categorias.map((cat) => (
          <Card
            key={cat.id}
            interactive
            selected={selected?.id === cat.id}
            onClick={() => onSelect(cat)}
            className="relative"
          >
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">{cat.name}</span>
                {cat.isCustom && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleIniciarEdicion(cat)
                      }}
                      className="text-texto-sec hover:text-acento transition-colors p-0.5"
                      aria-label="Editar categoría"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        eliminarCategoriaPersonalizada(cat.id)
                      }}
                      className="text-texto-sec hover:text-impostor transition-colors p-0.5"
                      aria-label="Eliminar categoría"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
              <p className="text-xs text-texto-sec truncate">
                {cat.words.slice(0, 4).join(', ')}...
              </p>
            </div>
          </Card>
        ))}
      </div>

      {/* Preview de categoría seleccionada */}
      {selected && (
        <div className="bg-superficie-alt rounded-xl p-3 border border-borde animate-fade-in">
          <p className="text-sm text-texto-sec mb-2">
            Palabras en <span className="text-texto font-medium">{selected.name}</span>:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {selected.words.slice(0, 8).map((w) => (
              <Badge key={w}>{w}</Badge>
            ))}
            {selected.words.length > 8 && (
              <Badge variant="acento">+{selected.words.length - 8}</Badge>
            )}
          </div>
        </div>
      )}

      {/* Crear / editar categoría */}
      {!formularioAbierto ? (
        <Button variant="ghost" onClick={() => setCreando(true)}>
          <Plus className="w-4 h-4" />
          Crear categoría propia
        </Button>
      ) : (
        <div className="bg-superficie rounded-xl p-4 border border-borde flex flex-col gap-3 animate-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="font-medium">{modoEdicion ? 'Editar categoría' : 'Nueva categoría'}</h3>
            <button onClick={resetForm} className="text-texto-sec hover:text-texto">
              <X className="w-5 h-5" />
            </button>
          </div>

          <input
            type="text"
            placeholder="Nombre de la categoría"
            value={nuevoNombre}
            onChange={(e) => setNuevoNombre(e.target.value)}
            className="w-full bg-superficie-alt border border-borde rounded-lg px-3 py-2 text-sm text-texto placeholder:text-texto-sec/50 focus:outline-none focus:border-acento"
          />

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Agregar palabra"
              value={inputPalabra}
              onChange={(e) => setInputPalabra(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAgregarPalabra()}
              className="flex-1 bg-superficie-alt border border-borde rounded-lg px-3 py-2 text-sm text-texto placeholder:text-texto-sec/50 focus:outline-none focus:border-acento"
            />
            <Button size="sm" onClick={handleAgregarPalabra} disabled={!inputPalabra.trim()}>
              <Plus className="w-4 h-4" />
            </Button>
          </div>

          {nuevasPalabras.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {nuevasPalabras.map((p) => (
                <span
                  key={p}
                  className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-superficie-alt border border-borde rounded-full"
                >
                  {p}
                  <button
                    onClick={() => setNuevasPalabras(nuevasPalabras.filter((w) => w !== p))}
                    className="text-texto-sec hover:text-impostor"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <p className="text-xs text-texto-sec">
            {nuevasPalabras.length}/10 palabras mínimo
          </p>

          <Button
            onClick={handleGuardar}
            disabled={!nuevoNombre.trim() || nuevasPalabras.length < 10}
            fullWidth
          >
            {modoEdicion ? 'Guardar cambios' : 'Crear categoría'}
          </Button>
        </div>
      )}
    </div>
  )
}
