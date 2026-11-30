import { jsPDF } from 'jspdf'
import { ExternalLink, FileDown, Megaphone, Phone, Scale } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge, Button, Card } from '@/components/ui'
import { categoriaLabel } from '@/config/constants'
import { AVISO_LEGAL } from '@/config/emergencia'

/** Muestra la "ruta de acción" que regresa el orientador. */
export default function RutaCard({ ruta, categoria }) {
  if (!ruta) return null

  return (
    <Card className="space-y-5 border-turquesa">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-bold text-navy">Tu ruta de acción</h3>
        {categoria && <Badge tone="info">{categoriaLabel(categoria)}</Badge>}
      </div>

      <section>
        <h4 className="flex items-center gap-1.5 text-sm font-semibold text-turquesa-dark">
          <Scale className="size-4" /> Derecho involucrado
        </h4>
        <p className="mt-1">{ruta.derecho}</p>
      </section>

      {ruta.articulos?.length > 0 && (
        <section>
          <h4 className="text-sm font-semibold text-turquesa-dark">Fundamento legal</h4>
          <ul className="mt-2 space-y-2">
            {ruta.articulos.map((a) => (
              <li key={a.id} className="rounded-xl bg-slate-50 p-3 text-sm">
                <b>
                  {a.ley}, art. {a.articulo}
                </b>
                <p className="text-slate-600">{a.resumen}</p>
                {a.url_fuente && (
                  <a href={a.url_fuente} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-celeste hover:underline">
                    Ver texto oficial <ExternalLink className="size-3" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {ruta.instituciones?.length > 0 && (
        <section>
          <h4 className="text-sm font-semibold text-turquesa-dark">¿A quién acudir?</h4>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {ruta.instituciones.map((i) => (
              <li key={i.id} className="rounded-xl border border-slate-200 p-3 text-sm">
                <b className="text-navy">{i.nombre}</b>
                {i.telefono && (
                  <a href={`tel:${i.telefono.replaceAll(' ', '')}`} className="mt-1 flex items-center gap-1 text-slate-700">
                    <Phone className="size-3.5" /> {i.telefono}
                  </a>
                )}
                {i.url && (
                  <a href={i.url} target="_blank" rel="noreferrer" className="mt-1 flex items-center gap-1 text-xs text-celeste hover:underline">
                    Sitio oficial <ExternalLink className="size-3" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {ruta.pasos?.length > 0 && (
        <section>
          <h4 className="text-sm font-semibold text-turquesa-dark">Pasos a seguir</h4>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
            {ruta.pasos.map((paso, idx) => (
              <li key={idx}>{paso}</li>
            ))}
          </ol>
        </section>
      )}

      {ruta.borrador && (
        <section>
          <h4 className="text-sm font-semibold text-turquesa-dark">Borrador de escrito</h4>
          <pre className="mt-2 max-h-56 overflow-auto rounded-xl bg-slate-50 p-3 text-xs whitespace-pre-wrap">{ruta.borrador}</pre>
        </section>
      )}

      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => descargarPDF(ruta, categoria)}>
          <FileDown className="size-4" /> Descargar PDF
        </Button>
        <Link to={`/buzon?categoria=${categoria ?? ''}`}>
          <Button variant="outline">
            <Megaphone className="size-4" /> Reportarlo en el buzón
          </Button>
        </Link>
      </div>

      <p className="text-xs text-slate-500">{AVISO_LEGAL}</p>
    </Card>
  )
}

function descargarPDF(ruta, categoria) {
  const doc = new jsPDF()
  const margin = 15
  const width = doc.internal.pageSize.getWidth() - margin * 2
  let y = 20

  const write = (text, { size = 11, bold = false, gap = 6 } = {}) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal')
    doc.setFontSize(size)
    for (const line of doc.splitTextToSize(String(text), width)) {
      if (y > 280) {
        doc.addPage()
        y = 20
      }
      doc.text(line, margin, y)
      y += size * 0.45
    }
    y += gap
  }

  write('Alza la Voz · Ruta de acción', { size: 16, bold: true })
  if (categoria) write(`Tipo de caso: ${categoriaLabel(categoria)}`)
  write('Derecho involucrado', { bold: true, gap: 2 })
  write(ruta.derecho)
  if (ruta.articulos?.length) {
    write('Fundamento legal', { bold: true, gap: 2 })
    ruta.articulos.forEach((a) => write(`• ${a.ley}, art. ${a.articulo}: ${a.resumen}`, { gap: 2 }))
    y += 4
  }
  if (ruta.instituciones?.length) {
    write('¿A quién acudir?', { bold: true, gap: 2 })
    ruta.instituciones.forEach((i) => write(`• ${i.nombre}${i.telefono ? ` · Tel. ${i.telefono}` : ''}`, { gap: 2 }))
    y += 4
  }
  if (ruta.pasos?.length) {
    write('Pasos a seguir', { bold: true, gap: 2 })
    ruta.pasos.forEach((p, idx) => write(`${idx + 1}. ${p}`, { gap: 2 }))
    y += 4
  }
  if (ruta.borrador) {
    write('Borrador de escrito', { bold: true, gap: 2 })
    write(ruta.borrador, { size: 10 })
  }
  write(AVISO_LEGAL, { size: 8 })

  doc.save('alza-la-voz-ruta.pdf')
}
