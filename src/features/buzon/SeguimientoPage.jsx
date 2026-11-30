import { useQuery } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Badge, Button, Card, inputClass, PageHeader, Spinner } from '@/components/ui'
import { categoriaLabel, ESTADOS_REPORTE, estadoLabel } from '@/config/constants'
import { consultarFolio } from './api'

export default function SeguimientoPage() {
  const [params, setParams] = useSearchParams()
  const folio = params.get('folio') ?? ''
  const [input, setInput] = useState(folio)

  const { data, isFetching, error } = useQuery({
    queryKey: ['folio', folio],
    queryFn: () => consultarFolio(folio),
    enabled: folio.length > 0,
  })

  const pasoActual = data ? ESTADOS_REPORTE.findIndex((e) => e.id === data.estado) : -1

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader icon={Search} accent="coral" title="Consulta tu folio" subtitle="Revisa en qué va tu reporte." />

      <form
        onSubmit={(e) => {
          e.preventDefault()
          setParams(input.trim() ? { folio: input.trim().toUpperCase() } : {})
        }}
        className="mb-6 flex gap-2"
      >
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="ALV-2026-00001-AB12" className={`${inputClass} font-mono uppercase`} />
        <Button type="submit">Buscar</Button>
      </form>

      {isFetching && <Spinner />}
      {error && <p className="text-alerta">{error.message}</p>}
      {folio && !isFetching && data === null && <p className="text-slate-600">No encontramos ese folio. Revisa que esté bien escrito.</p>}

      {data && (
        <Card className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-lg font-bold text-navy">{data.folio}</span>
            <Badge tone="info">{categoriaLabel(data.categoria)}</Badge>
          </div>

          {/* Barra de progreso de estados */}
          <ol className="grid grid-cols-5 gap-1">
            {ESTADOS_REPORTE.map((e, idx) => (
              <li key={e.id} className="text-center">
                <div className={`h-2 rounded-full ${idx <= pasoActual ? 'bg-turquesa' : 'bg-slate-200'}`} />
                <span className={`mt-1 block text-[11px] ${idx === pasoActual ? 'font-bold text-navy' : 'text-slate-500'}`}>{e.label}</span>
              </li>
            ))}
          </ol>

          <ul className="space-y-3 border-l-2 border-slate-200 pl-4">
            {data.historial?.map((h, idx) => (
              <li key={idx}>
                <p className="text-sm font-semibold text-navy">{estadoLabel(h.estado)}</p>
                {h.nota_publica && <p className="text-sm text-slate-600">{h.nota_publica}</p>}
                <p className="text-xs text-slate-400">{new Date(h.created_at).toLocaleString('es-MX')}</p>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}
