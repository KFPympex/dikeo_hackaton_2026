import { zodResolver } from '@hookform/resolvers/zod'
import { Megaphone, Paperclip, Search } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button, Card, Field, inputClass, PageHeader } from '@/components/ui'
import { CATEGORIAS, ESTADOS_MX } from '@/config/constants'
import { crearReporte, MAX_FOTOS, subirEvidencias } from './api'
import FolioExito from './components/FolioExito'

const schema = z
  .object({
    categoria: z.enum(CATEGORIAS.map((c) => c.id), { message: 'Elige una categoría' }),
    descripcion: z.string().trim().min(20, 'Cuéntanos un poco más (mínimo 20 caracteres)').max(3000),
    estado_mx: z.string().min(1, 'Elige tu estado'),
    municipio: z.string().max(120).optional(),
    es_anonimo: z.boolean(),
    contacto: z.string().max(160).optional(),
    acepta: z.literal(true, { message: 'Debes aceptar el aviso para continuar' }),
  })
  .refine((v) => v.es_anonimo || (v.contacto && v.contacto.trim().length > 3), {
    path: ['contacto'],
    message: 'Deja un correo o teléfono, o marca el reporte como anónimo',
  })

/**
 * Módulo 2 · Buzón ciudadano (Pareja B)
 */
export default function BuzonPage() {
  const [params] = useSearchParams()
  const [folio, setFolio] = useState(null)
  const [fotos, setFotos] = useState([])

  const categoriaInicial = CATEGORIAS.some((c) => c.id === params.get('categoria')) ? params.get('categoria') : undefined

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { categoria: categoriaInicial ?? '', es_anonimo: true, descripcion: '', estado_mx: '' },
  })

  const esAnonimo = watch('es_anonimo')

  async function onSubmit(values) {
    try {
      const evidencias = fotos.length ? await subirEvidencias(fotos) : []
      const { folio: nuevoFolio } = await crearReporte({ ...values, evidencias })
      setFolio(nuevoFolio)
    } catch (err) {
      toast.error(err.message || 'No pudimos enviar tu reporte.')
    }
  }

  if (folio) {
    return (
      <FolioExito
        folio={folio}
        onNuevo={() => {
          setFolio(null)
          setFotos([])
          reset()
        }}
      />
    )
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader icon={Megaphone} accent="coral" title="Buzón ciudadano" subtitle="Reporta lo que afecta a tu comunidad. Tú decides si das tus datos.">
        <Link to="/buzon/seguimiento">
          <Button variant="outline">
            <Search className="size-4" /> Consultar folio
          </Button>
        </Link>
      </PageHeader>

      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Field label="¿De qué se trata?" error={errors.categoria?.message}>
            <select {...register('categoria')} className={inputClass}>
              <option value="" disabled>
                Elige una opción
              </option>
              {CATEGORIAS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.emoji} {c.label}
                </option>
              ))}
            </select>
          </Field>

          <Field
            label="¿Qué pasó?"
            error={errors.descripcion?.message}
            hint="Describe qué, cuándo y dónde. No escribas nombres completos de personas ni datos de menores."
          >
            <textarea {...register('descripcion')} rows={5} className={inputClass} />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Estado" error={errors.estado_mx?.message}>
              <select {...register('estado_mx')} className={inputClass}>
                <option value="">Elige tu estado</option>
                {ESTADOS_MX.map((e) => (
                  <option key={e}>{e}</option>
                ))}
              </select>
            </Field>
            <Field label="Municipio o alcaldía (opcional)">
              <input {...register('municipio')} className={inputClass} />
            </Field>
          </div>

          <Field label={`Fotos (opcional, máx. ${MAX_FOTOS})`} hint="Quitamos automáticamente la ubicación GPS de tus fotos.">
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 px-3 py-3 text-sm text-slate-600 hover:border-celeste">
              <Paperclip className="size-4" />
              {fotos.length ? `${fotos.length} foto(s) seleccionada(s)` : 'Adjuntar fotos'}
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => setFotos(Array.from(e.target.files ?? []).slice(0, MAX_FOTOS))}
              />
            </label>
          </Field>

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...register('es_anonimo')} className="size-4 accent-turquesa" />
            Enviar de forma anónima
          </label>

          {!esAnonimo && (
            <Field label="Correo o teléfono de contacto" error={errors.contacto?.message} hint="Solo lo verá el equipo que revisa los reportes.">
              <input {...register('contacto')} className={inputClass} />
            </Field>
          )}

          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" {...register('acepta')} className="mt-0.5 size-4 accent-turquesa" />
            <span>
              Entiendo que este reporte <b>no sustituye una denuncia formal</b> ante las autoridades y que mi información
              no se publicará.
              {errors.acepta && <span className="block text-xs text-alerta">{errors.acepta.message}</span>}
            </span>
          </label>

          <Button type="submit" loading={isSubmitting} className="w-full">
            Enviar reporte
          </Button>
        </form>
      </Card>
    </div>
  )
}
