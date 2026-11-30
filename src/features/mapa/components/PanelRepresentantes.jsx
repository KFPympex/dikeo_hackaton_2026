import { Info, Landmark, MapPin, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Spinner } from '@/components/ui'
import { nombreEntidad } from '@/config/entidades'
import TarjetaDiputado from './TarjetaDiputado'

/**
 * Información de representantes según el nivel elegido en el mapa:
 *   país → composición de la Cámara · estado → sus diputados · municipio → su(s) diputado(s)
 */
export default function PanelRepresentantes({ seleccion, nombreMunicipio, datos, distritosMun, onSelect }) {
  if (!datos) return <Spinner label="Cargando diputados…" />

  const { diputados } = datos
  return (
    <div className="space-y-5">
      {seleccion.municipio ? (
        <NivelMunicipio
          diputados={diputados}
          cve={seleccion.estado}
          nombre={nombreMunicipio}
          distritos={distritosMun?.[seleccion.municipio] ?? []}
          onVerEstado={() => onSelect({ estado: seleccion.estado, municipio: null })}
        />
      ) : seleccion.estado ? (
        <NivelEstado diputados={diputados} cve={seleccion.estado} />
      ) : (
        <NivelPais diputados={diputados} />
      )}

      <p className="flex gap-2 rounded-2xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-500">
        <Info className="mt-0.5 size-3.5 shrink-0" />
        <span>
          Fuente: {datos.fuente}, consultado el {new Date(`${datos.fecha_consulta}T12:00:00`).toLocaleDateString('es-MX', { dateStyle: 'long' })}.
          Distritos: INE (distritación 2023). Información pública y oficial: Alza la Voz no evalúa ni respalda a ningún partido.
        </span>
      </p>
    </div>
  )
}

function NivelPais({ diputados }) {
  const porPartido = useMemo(() => {
    const c = {}
    diputados.forEach((d) => (c[d.partido] = (c[d.partido] ?? 0) + 1))
    return Object.entries(c).sort((a, b) => b[1] - a[1])
  }, [diputados])
  const mr = diputados.filter((d) => d.distrito).length

  return (
    <>
      <Encabezado icon={Landmark} titulo="Cámara de Diputados" subtitulo="LXVI Legislatura (2024–2027)" />
      <div className="grid grid-cols-2 gap-2">
        <Cifra valor={mr} texto="de mayoría relativa (votas por ellos en tu distrito)" />
        <Cifra valor={diputados.length - mr} texto="de representación proporcional (plurinominales)" />
      </div>
      <div>
        <p className="mb-2 text-xs font-semibold text-slate-500 uppercase">Integrantes por grupo parlamentario</p>
        <ul className="space-y-1.5">
          {porPartido.map(([p, n]) => (
            <li key={p} className="grid grid-cols-[90px_1fr_36px] items-center gap-2 text-sm">
              <span className="truncate font-medium text-navy">{p}</span>
              <span className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <span className="block h-full rounded-full bg-navy/70" style={{ width: `${(n / diputados.length) * 100}%` }} />
              </span>
              <span className="text-right font-semibold text-navy">{n}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="rounded-2xl border border-dashed border-turquesa bg-turquesa-soft/50 p-4 text-sm text-navy">
        👆 <b>Toca un estado</b> en el mapa (o elígelo arriba) para ver a sus diputados. Luego elige tu municipio para saber
        quién te representa.
      </p>
    </>
  )
}

function NivelEstado({ diputados, cve }) {
  const [verPluris, setVerPluris] = useState(false)
  const mr = diputados.filter((d) => d.cve_ent === cve && d.distrito).sort((a, b) => a.distrito - b.distrito)
  const rp = diputados.filter((d) => d.cve_ent === cve && !d.distrito)

  return (
    <>
      <Encabezado icon={MapPin} titulo={nombreEntidad(cve)} subtitulo={`${mr.length} distritos electorales federales`} />
      <p className="rounded-2xl border border-dashed border-turquesa bg-turquesa-soft/50 p-3 text-sm text-navy">
        👆 Elige tu <b>municipio</b> en el mapa para saber cuál es tu distrito.
      </p>
      <Seccion titulo="Diputados de mayoría relativa" icon={Users}>
        {mr.map((d) => (
          <TarjetaDiputado key={d.id} diputado={d} />
        ))}
      </Seccion>
      {rp.length > 0 && (
        <div>
          <button onClick={() => setVerPluris((v) => !v)} className="text-sm font-semibold text-turquesa-dark hover:underline">
            {verPluris ? 'Ocultar' : 'Ver'} {rp.length} plurinominales registrados por {nombreEntidad(cve)}
          </button>
          {verPluris && (
            <div className="mt-2 space-y-2">
              {rp.map((d) => (
                <TarjetaDiputado key={d.id} diputado={d} />
              ))}
            </div>
          )}
        </div>
      )}
    </>
  )
}

function NivelMunicipio({ diputados, cve, nombre, distritos, onVerEstado }) {
  const deEstado = diputados.filter((d) => d.cve_ent === cve && d.distrito)
  const tuyos = distritos.map(([dis]) => deEstado.find((d) => d.distrito === dis)).filter(Boolean)
  const varios = tuyos.length > 1

  return (
    <>
      <Encabezado icon={MapPin} titulo={nombre ?? 'Municipio'} subtitulo={nombreEntidad(cve)} />
      <Seccion titulo={varios ? 'Tus diputados federales' : 'Tu diputado(a) federal'} icon={Users}>
        {tuyos.length === 0 && <p className="text-sm text-slate-500">No encontramos el distrito de este municipio.</p>}
        {tuyos.map((d, i) => (
          <TarjetaDiputado key={d.id} diputado={d} destacado abiertaInicial={!varios && i === 0} />
        ))}
      </Seccion>
      {varios && (
        <p className="flex gap-2 rounded-2xl bg-sol-soft p-3 text-sm text-amber-800">
          <Info className="mt-0.5 size-4 shrink-0" />
          <span>
            Este municipio está dividido en <b>{tuyos.length} distritos</b>. El tuyo depende de tu sección electoral, que viene
            en tu credencial del INE.
          </span>
        </p>
      )}
      <button onClick={onVerEstado} className="text-sm font-semibold text-turquesa-dark hover:underline">
        Ver todos los diputados de {nombreEntidad(cve)} →
      </button>
    </>
  )
}

function Encabezado({ icon: Icon, titulo, subtitulo }) {
  return (
    <div className="flex items-center gap-3">
      <div className="grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-celeste to-turquesa text-white shadow-soft">
        <Icon className="size-5" />
      </div>
      <div>
        <h2 className="text-xl font-extrabold text-navy">{titulo}</h2>
        <p className="text-sm text-slate-500">{subtitulo}</p>
      </div>
    </div>
  )
}

function Seccion({ titulo, icon: Icon, children }) {
  return (
    <div>
      <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase">
        <Icon className="size-3.5" /> {titulo}
      </p>
      <div className="space-y-2">{children}</div>
    </div>
  )
}

function Cifra({ valor, texto }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-3">
      <p className="font-display text-3xl font-extrabold text-navy">{valor}</p>
      <p className="text-xs text-slate-500">{texto}</p>
    </div>
  )
}
