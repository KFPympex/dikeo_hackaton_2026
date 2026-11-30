import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Image, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Badge, Button, Card, inputClass, PageHeader, Spinner } from '@/components/ui'
import { categoriaLabel, ESTADOS_REPORTE, estadoLabel } from '@/config/constants'
import { cambiarEstado, listarReportes, urlEvidencia } from './api'

/**
 * Panel administrativo del buzón (Pareja B).
 */
export default function AdminPage() {
  const [filtro, setFiltro] = useState('')
  const { data: reportes = [], isLoading, error } = useQuery({
    queryKey: ['reportes', filtro],
    queryFn: () => listarReportes({ estado: filtro }),
  })

  const conteo = Object.fromEntries(ESTADOS_REPORTE.map((e) => [e.id, reportes.filter((r) => r.estado === e.id).length]))

  return (
    <div>
      <PageHeader icon={ShieldCheck} accent="sol" title="Panel de reportes" subtitle="Revisa, canaliza y da seguimiento a los reportes ciudadanos." />

      <div className="mb-4 flex flex-wrap gap-2">
        <FiltroBtn activo={filtro === ''} onClick={() => setFiltro('')}>
          Todos
        </FiltroBtn>
        {ESTADOS_REPORTE.map((e) => (
          <FiltroBtn key={e.id} activo={filtro === e.id} onClick={() => setFiltro(e.id)}>
            {e.label} {!filtro && `(${conteo[e.id]})`}
          </FiltroBtn>
        ))}
      </div>

      {isLoading && <Spinner />}
      {error && <p className="text-alerta">{error.message}</p>}

      <div className="space-y-3">
        {reportes.map((r) => (
          <ReporteItem key={r.id} reporte={r} />
        ))}
        {!isLoading && reportes.length === 0 && <p className="text-slate-500">No hay reportes.</p>}
      </div>
    </div>
  )
}

function FiltroBtn({ activo, children, ...props }) {
  return (
    <button
      className={`rounded-full px-3 py-1.5 text-sm font-medium ${activo ? 'bg-navy text-white' : 'bg-white text-navy ring-1 ring-slate-200 hover:bg-slate-100'}`}
      {...props}
    >
      {children}
    </button>
  )
}

function ReporteItem({ reporte }) {
  const queryClient = useQueryClient()
  const [abierto, setAbierto] = useState(false)
  const [estado, setEstado] = useState(reporte.estado)
  const [nota, setNota] = useState('')

  const mutation = useMutation({
    mutationFn: () => cambiarEstado({ reportId: reporte.id, estado, notaPublica: nota }),
    onSuccess: () => {
      toast.success('Estado actualizado')
      setNota('')
      queryClient.invalidateQueries({ queryKey: ['reportes'] })
    },
    onError: (err) => toast.error(err.message),
  })

  return (
    <Card className="p-4">
      <button onClick={() => setAbierto((a) => !a)} className="flex w-full flex-wrap items-center justify-between gap-2 text-left">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono font-bold text-navy">{reporte.folio}</span>
          <Badge tone="info">{categoriaLabel(reporte.categoria)}</Badge>
          <Badge tone={reporte.estado === 'concluido' ? 'success' : 'warning'}>{estadoLabel(reporte.estado)}</Badge>
          {reporte.es_anonimo && <Badge>Anónimo</Badge>}
        </div>
        <span className="text-xs text-slate-500">
          {reporte.estado_mx} · {new Date(reporte.created_at).toLocaleDateString('es-MX')}
        </span>
      </button>

      {abierto && (
        <div className="mt-4 space-y-4 border-t border-slate-100 pt-4">
          <p className="text-sm whitespace-pre-wrap">{reporte.descripcion}</p>
          {reporte.contacto && <p className="text-sm text-slate-600">Contacto: {reporte.contacto}</p>}

          {reporte.report_attachments?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {reporte.report_attachments.map((a) => (
                <Button
                  key={a.path}
                  variant="outline"
                  onClick={async () => {
                    try {
                      window.open(await urlEvidencia(a.path), '_blank', 'noopener')
                    } catch (err) {
                      toast.error(err.message)
                    }
                  }}
                >
                  <Image className="size-4" /> Ver evidencia
                </Button>
              ))}
            </div>
          )}

          <div className="grid gap-2 sm:grid-cols-[200px_1fr_auto]">
            <select value={estado} onChange={(e) => setEstado(e.target.value)} className={inputClass}>
              {ESTADOS_REPORTE.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.label}
                </option>
              ))}
            </select>
            <input
              value={nota}
              onChange={(e) => setNota(e.target.value)}
              placeholder="Nota visible para quien reportó (opcional)"
              className={inputClass}
            />
            <Button variant="secondary" loading={mutation.isPending} onClick={() => mutation.mutate()}>
              Guardar
            </Button>
          </div>
        </div>
      )}
    </Card>
  )
}
