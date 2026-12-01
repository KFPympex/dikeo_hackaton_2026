import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Button, Card } from '@/components/ui'
import { HISTORIA } from './historia'
import { IconoDato } from '@/components/Icono'

/** Motor de historias ramificadas. El contenido vive en historia.js. */
export default function QueHariasTu({ onFinish }) {
  const [nodoId, setNodoId] = useState(HISTORIA.inicio)
  const [puntos, setPuntos] = useState(0)
  const nodo = HISTORIA.nodos[nodoId]

  return (
    <AnimatePresence mode="wait">
      <motion.div key={nodoId} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
        <Card className="space-y-5">
          <span className="grid size-16 place-items-center rounded-2xl bg-celeste-soft text-dikeo-azul"><IconoDato n={nodo.icono} className="size-9" /></span>
          <p className="text-lg text-navy">{nodo.texto}</p>

          {nodo.final ? (
            <Button onClick={() => onFinish({ score: puntos, total: HISTORIA.puntosMax })}>Ver resultado</Button>
          ) : (
            <div className="grid gap-2">
              {nodo.opciones.map((op) => (
                <button
                  key={op.texto}
                  onClick={() => {
                    setPuntos((p) => p + op.puntos)
                    setNodoId(op.ir)
                  }}
                  className="rounded-xl border border-slate-200 px-4 py-3 text-left text-sm font-medium text-navy transition hover:border-turquesa hover:bg-celeste-soft"
                >
                  {op.texto}
                </button>
              ))}
            </div>
          )}
        </Card>
      </motion.div>
    </AnimatePresence>
  )
}
