import { CircleCheck, Copy } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Button, Card } from '@/components/ui'

export default function FolioExito({ folio, onNuevo }) {
  const urlSeguimiento = `${window.location.origin}/buzon/seguimiento?folio=${folio}`

  return (
    <Card className="mx-auto max-w-md space-y-4 text-center">
      <CircleCheck className="mx-auto size-12 text-turquesa-dark" />
      <h2 className="text-xl font-bold text-navy">¡Tu reporte fue recibido!</h2>
      <p className="text-sm text-slate-600">Guarda tu folio para consultar el estado de tu reporte.</p>

      <button
        onClick={() => navigator.clipboard.writeText(folio).then(() => toast.success('Folio copiado'))}
        className="mx-auto flex items-center gap-2 rounded-xl bg-celeste-soft px-4 py-2 font-mono text-2xl font-bold text-navy"
      >
        {folio} <Copy className="size-4" />
      </button>

      <div className="mx-auto w-fit rounded-xl bg-white p-3 ring-1 ring-slate-200">
        <QRCodeSVG value={urlSeguimiento} size={150} fgColor="#0b1f3a" />
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        <Link to={`/buzon/seguimiento?folio=${folio}`}>
          <Button variant="secondary">Ver estado</Button>
        </Link>
        <Button variant="outline" onClick={onNuevo}>
          Hacer otro reporte
        </Button>
      </div>

      <p className="text-xs text-slate-500">
        Este reporte no sustituye una denuncia formal. Si se trata de un delito, también puedes denunciar ante la
        Fiscalía o de forma anónima al 089.
      </p>
    </Card>
  )
}
