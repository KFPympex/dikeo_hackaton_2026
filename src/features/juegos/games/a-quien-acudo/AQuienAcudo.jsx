import { DndContext, PointerSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors } from '@dnd-kit/core'
import { useState } from 'react'
import { toast } from 'sonner'
import { INSTITUCIONES, PROBLEMAS } from './datos'
import { IconoDato } from '@/components/Icono'

/**
 * Versión base funcional con dnd-kit. Pareja C: pulir animaciones,
 * mostrar explicación por problema y agregar temporizador si da tiempo.
 */
export default function AQuienAcudo({ onFinish }) {
  const [pendientes, setPendientes] = useState(PROBLEMAS)
  const [aciertos, setAciertos] = useState(0)
  const [fallados, setFallados] = useState(() => new Set()) // problemas con al menos un error

  const sensors = useSensors(useSensor(PointerSensor), useSensor(TouchSensor, { activationConstraint: { delay: 100, tolerance: 5 } }))

  function handleDragEnd({ active, over }) {
    if (!over) return
    const problema = PROBLEMAS.find((p) => p.id === active.id)
    if (problema.institucion !== over.id) {
      toast.error('Esa institución no es la indicada. ¡Intenta otra!')
      setFallados((prev) => new Set(prev).add(problema.id))
      return
    }
    toast.success('¡Correcto!')
    const nuevosAciertos = fallados.has(problema.id) ? aciertos : aciertos + 1
    setAciertos(nuevosAciertos)
    const restantes = pendientes.filter((p) => p.id !== problema.id)
    setPendientes(restantes)
    if (restantes.length === 0) onFinish({ score: nuevosAciertos, total: PROBLEMAS.length })
  }

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <p className="mb-3 text-sm text-slate-600">Arrastra cada problema a la institución que puede ayudarte.</p>
      <div className="mb-6 flex min-h-16 flex-wrap gap-2">
        {pendientes.map((p) => (
          <Problema key={p.id} problema={p} />
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {INSTITUCIONES.map((i) => (
          <Zona key={i.id} institucion={i} />
        ))}
      </div>
    </DndContext>
  )
}

function Problema({ problema }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: problema.id })
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={transform ? { transform: `translate(${transform.x}px, ${transform.y}px)` } : undefined}
      className={`z-10 cursor-grab touch-none rounded-xl bg-navy px-3 py-2 text-sm text-white shadow ${isDragging ? 'opacity-80 ring-2 ring-turquesa' : ''}`}
    >
      {problema.texto}
    </div>
  )
}

function Zona({ institucion }) {
  const { setNodeRef, isOver } = useDroppable({ id: institucion.id })
  return (
    <div
      ref={setNodeRef}
      className={`flex min-h-24 items-center gap-3 rounded-2xl border-2 border-dashed p-4 transition ${
        isOver ? 'border-turquesa bg-celeste-soft' : 'border-slate-300 bg-white'
      }`}
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-celeste-soft text-dikeo-azul"><IconoDato n={institucion.icono} className="size-6" /></span>
      <span className="font-semibold text-navy">{institucion.nombre}</span>
    </div>
  )
}
