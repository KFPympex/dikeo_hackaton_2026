import { Building2, Flag, Home, Info, Landmark, MapPin, Scale, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import { cx, Spinner } from '@/components/ui'
import { nombreEntidad } from '@/config/entidades'
import {
  useAyuntamientos,
  useContendientes,
  useDiputadosLocales,
  useDistritosLocales,
  useGobernadores,
  usePresidencia,
  usePresidentesMunicipales,
} from '../datos'
import { fechaLarga, TERMINO_DIPUTADOS_FEDERALES } from '../electoral'
import Contendientes from './Contendientes'
import EstatusElectoral from './EstatusElectoral'
import TarjetaDiputado from './TarjetaDiputado'
import TarjetaFuncionario from './TarjetaFuncionario'

const partidoCorto = (p) => (p ? (/^morena$/i.test(p) ? 'Morena' : p) : null)
const anio = (iso) => iso?.slice(0, 4)
const CDMX = '09'

/**
 * Panel del mapa:
 *   1. Quién gobierna: Presidencia de la República → gubernatura → presidencia municipal / alcaldía,
 *      cada cargo con su estatus electoral y "rumbo a la elección" (candidaturas oficiales o aspirantes).
 *   2. Quién te representa en el Congreso: diputaciones locales y federales.
 */
export default function PanelRepresentantes({ seleccion, nombreMunicipio, datos, distritosMun, onSelect }) {
  const q = {
    presidencia: usePresidencia().data,
    gobernadores: useGobernadores().data,
    locales: useDiputadosLocales().data,
    distritosLocales: useDistritosLocales().data,
    ayuntamientos: useAyuntamientos().data,
    presidentes: usePresidentesMunicipales().data,
    contendientes: useContendientes().data,
  }
  if (!datos) return <Spinner label="Cargando representantes…" />

  const { estado: cve, municipio: cvegeo } = seleccion
  const titulo = cvegeo ? nombreMunicipio ?? 'Municipio' : cve ? nombreEntidad(cve) : 'México'
  const subtitulo = cvegeo ? nombreEntidad(cve) : cve ? 'Gobierno y representantes del estado' : 'Gobierno federal y Congreso'

  return (
    <div className="space-y-6">
      <Encabezado icon={MapPin} titulo={titulo} subtitulo={subtitulo} />

      <QuienGobierna q={q} cve={cve} cvegeo={cvegeo} nombreMunicipio={nombreMunicipio} />

      <div>
        <TituloBloque icon={Scale} titulo="Quién te representa en el Congreso" />
        {cvegeo ? (
          <CongresoMunicipio
            q={q}
            diputados={datos.diputados}
            cve={cve}
            cvegeo={cvegeo}
            distritosFed={distritosMun?.[cvegeo] ?? []}
            onVerEstado={() => onSelect({ estado: cve, municipio: null })}
          />
        ) : cve ? (
          <CongresoEstado q={q} diputados={datos.diputados} cve={cve} />
        ) : (
          <CongresoPais diputados={datos.diputados} />
        )}
      </div>

      <Fuentes datos={datos} q={q} />
    </div>
  )
}

/* ============================== QUIÉN GOBIERNA ============================== */
function QuienGobierna({ q, cve, cvegeo, nombreMunicipio }) {
  const p = q.presidencia
  const g = cve && q.gobernadores?.gobernadores?.[cve]
  const ayto = cvegeo && q.ayuntamientos?.ayuntamientos?.[cvegeo]
  const alcalde = cvegeo && q.presidentes?.municipios?.[cvegeo]
  const esCDMX = cve === CDMX
  const sni = ayto?.sistema === 'normativo_indigena'
  const c = q.contendientes?.cargos ?? {}
  const nivelMasBajo = cvegeo ? 'municipal' : cve ? 'estatal' : 'federal'

  return (
    <div>
      <TituloBloque icon={Landmark} titulo="Quién gobierna" />
      <ol className="relative space-y-3 border-l-2 border-dashed border-slate-200 pl-4">
        {/* Federal */}
        <Nivel etiqueta="Federal" icon={Flag}>
          {p ? (
            <TarjetaFuncionario
              cargo={p.cargo}
              nombre={p.nombre}
              partido={p.partido}
              detalle={`${anio(p.inicio)}–${anio(p.termino)}`}
              trayectoria={p.trayectoria}
              fuente={{ texto: p.fuente, url: p.fuente_url }}
              destacado={nivelMasBajo === 'federal'}
              abiertaInicial={nivelMasBajo === 'federal'}
            >
              <EstatusElectoral termino={p.termino} conCandidaturas={false} />
              <Contendientes cargo={c.federal} />
            </TarjetaFuncionario>
          ) : (
            <Cargando />
          )}
        </Nivel>

        {/* Estatal */}
        {cve && (
          <Nivel etiqueta="Estatal" icon={Building2}>
            {g ? (
              <TarjetaFuncionario
                cargo={`${g.cargo} de ${cve === CDMX ? 'la Ciudad de México' : nombreEntidad(cve)}`}
                nombre={g.nombre}
                partido={partidoCorto(g.partido)}
                detalle={`${anio(g.inicio)}–${anio(g.termino)}`}
                trayectoria={g.cargos_previos}
                fuente={{ texto: 'Wikipedia (gobernantes en funciones)', url: q.gobernadores.fuente_url }}
                destacado={nivelMasBajo === 'estatal'}
                abiertaInicial={nivelMasBajo === 'estatal'}
              >
                <EstatusElectoral termino={g.termino} conCandidaturas={false} />
                <Contendientes cargo={c[`estado:${cve}`]} />
              </TarjetaFuncionario>
            ) : (
              <Cargando />
            )}
          </Nivel>
        )}

        {/* Municipal */}
        {cvegeo && (
          <Nivel etiqueta={esCDMX ? 'Alcaldía' : 'Municipal'} icon={Home}>
            <TarjetaFuncionario
              cargo={alcalde?.cargo ?? (esCDMX ? `Alcaldía de ${nombreMunicipio ?? ''}` : sni ? 'Autoridad municipal' : `Presidencia municipal de ${nombreMunicipio ?? ''}`)}
              nombre={alcalde?.nombre ?? null}
              partido={alcalde?.partido}
              detalle={alcalde?.periodo}
              pendiente={`Todavía no capturamos el nombre de quien encabeza ${esCDMX ? 'esta alcaldía' : 'este ayuntamiento'} con una fuente oficial actualizada. Consulta su sitio oficial.`}
              fuente={alcalde ? { texto: `Sitio oficial (consultado ${fechaLarga(alcalde.fecha_consulta)})`, url: alcalde.fuente_url } : null}
              enlaces={ayto?.web ? [{ texto: esCDMX ? 'Sitio de la alcaldía' : 'Sitio del ayuntamiento', url: ayto.web }] : []}
              destacado={Boolean(alcalde)}
              abiertaInicial
            >
              <EstatusElectoral termino={ayto?.termino_estimado} estimado={!alcalde} sistemaIndigena={sni} conCandidaturas={false} />
              {!sni && <Contendientes cargo={c[`municipio:${cvegeo}`]} />}
            </TarjetaFuncionario>
          </Nivel>
        )}
      </ol>
    </div>
  )
}

function Nivel({ etiqueta, icon: Icon, children }) {
  return (
    <li className="relative">
      <span className="absolute top-3 -left-[27px] grid size-5 place-items-center rounded-full bg-navy text-white ring-4 ring-white">
        <Icon className="size-3" />
      </span>
      <p className="mb-1 text-[11px] font-bold tracking-wide text-slate-400 uppercase">{etiqueta}</p>
      {children}
    </li>
  )
}

/* ============================== CONGRESO ============================== */
function CongresoPais({ diputados }) {
  const porPartido = useMemo(() => {
    const c = {}
    diputados.forEach((d) => (c[d.partido] = (c[d.partido] ?? 0) + 1))
    return Object.entries(c).sort((a, b) => b[1] - a[1])
  }, [diputados])
  const mr = diputados.filter((d) => d.distrito).length

  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-navy">Cámara de Diputados · LXVI Legislatura (2024–2027)</p>
      <div className="grid grid-cols-2 gap-2">
        <Cifra valor={mr} texto="de mayoría relativa (votas por ellos en tu distrito)" />
        <Cifra valor={diputados.length - mr} texto="de representación proporcional" />
      </div>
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
      <EstatusElectoral termino={TERMINO_DIPUTADOS_FEDERALES} />
      <p className="rounded-2xl border border-dashed border-turquesa bg-turquesa-soft/50 p-4 text-sm text-navy">
        👆 <b>Toca un estado</b> en el mapa (o elígelo arriba) para ver quién lo gobierna. Luego elige tu municipio.
      </p>
    </div>
  )
}

function CongresoEstado({ q, diputados, cve }) {
  const [verLocales, setVerLocales] = useState(false)
  const [verFederales, setVerFederales] = useState(false)
  const congreso = q.locales?.estados?.[cve]
  const federales = diputados.filter((d) => d.cve_ent === cve).sort((a, b) => (a.distrito ?? 99) - (b.distrito ?? 99))

  return (
    <div className="space-y-3">
      <Subtitulo>Congreso de {nombreEntidad(cve)}</Subtitulo>
      <ResumenCongreso congreso={congreso} />
      {congreso && congreso.estado !== 'no_disponible' && (
        <>
          {congreso.termino && <EstatusElectoral termino={congreso.termino} />}
          <Boton onClick={() => setVerLocales((v) => !v)}>
            {verLocales ? 'Ocultar' : 'Ver'} {congreso.diputados.length} diputados locales
          </Boton>
          {verLocales &&
            [...congreso.diputados]
              .sort((a, b) => (a.distrito ?? 99) - (b.distrito ?? 99))
              .map((d) => (
                <TarjetaFuncionario
                  key={`${d.nombre}-${d.distrito}`}
                  cargo={d.distrito ? `Diputación local · Distrito ${d.distrito}` : 'Diputación local · Plurinominal'}
                  nombre={d.nombre}
                  partido={partidoCorto(d.partido)}
                  detalle={d.principio}
                  fuente={{ texto: 'Cámara de Diputados · SEDIA', url: congreso.fuente_url }}
                />
              ))}
        </>
      )}

      <Subtitulo>Diputados federales de {nombreEntidad(cve)}</Subtitulo>
      <p className="text-sm text-slate-600">
        {federales.filter((d) => d.distrito).length} de mayoría relativa · {federales.filter((d) => !d.distrito).length} plurinominales
      </p>
      <Boton onClick={() => setVerFederales((v) => !v)}>{verFederales ? 'Ocultar' : 'Ver'} diputados federales</Boton>
      {verFederales && federales.map((d) => <TarjetaDiputado key={d.id} diputado={d} />)}

      <p className="rounded-2xl border border-dashed border-turquesa bg-turquesa-soft/50 p-3 text-sm text-navy">
        👆 Elige tu <b>municipio</b> para ver a tu presidencia municipal y a tus diputados local y federal.
      </p>
    </div>
  )
}

function ResumenCongreso({ congreso }) {
  if (!congreso) return <Cargando />
  if (congreso.estado === 'no_disponible') {
    return (
      <p className="rounded-xl bg-sol-soft p-3 text-xs text-amber-800">
        Aún no tenemos la integración vigente de este congreso con una fuente verificable. Pendiente de captura.
      </p>
    )
  }
  return (
    <div className="rounded-xl bg-slate-50 p-3 text-sm">
      <p className="font-semibold text-navy">
        {congreso.legislatura} Legislatura
        {congreso.termino && (
          <span className="font-normal text-slate-500">
            {' '}
            · {congreso.inicio ? `${anio(congreso.inicio)}–${anio(congreso.termino)}` : `hasta ${anio(congreso.termino)}`}
          </span>
        )}
      </p>
      <p className="text-xs text-slate-500">
        {congreso.diputados.filter((d) => d.distrito).length} de mayoría relativa · {congreso.diputados.filter((d) => !d.distrito).length}{' '}
        plurinominales
      </p>
      {congreso.estado === 'parcial' && (
        <p className="mt-1 text-xs text-amber-700">Falta verificar el/los distrito(s) {congreso.distritos_faltantes.join(', ')}.</p>
      )}
      {congreso.nota && <p className="mt-1 text-xs text-slate-400">{congreso.nota}</p>}
    </div>
  )
}

function CongresoMunicipio({ q, diputados, cve, cvegeo, distritosFed, onVerEstado }) {
  const federales = distritosFed.map(([dis]) => diputados.find((d) => d.cve_ent === cve && d.distrito === dis)).filter(Boolean)
  const congreso = q.locales?.estados?.[cve]
  const distLoc = q.distritosLocales?.municipios?.[cvegeo]?.locales ?? []
  const variosFed = federales.length > 1
  const variosLoc = distLoc.length > 1

  return (
    <div className="space-y-3">
      <Subtitulo>{variosLoc ? 'Tus diputados locales' : 'Tu diputado(a) local'}</Subtitulo>
      {distLoc.length === 0 && <p className="text-sm text-slate-500">No encontramos el distrito local de este municipio.</p>}
      {distLoc.map(([dis]) => {
        const d = congreso?.estado !== 'no_disponible' ? congreso?.diputados.find((x) => x.distrito === dis) : null
        return (
          <TarjetaFuncionario
            key={dis}
            cargo={`Diputación local · Distrito ${dis}${congreso?.legislatura ? ` · ${congreso.legislatura} Legislatura` : ''}`}
            nombre={d?.nombre ?? null}
            partido={partidoCorto(d?.partido)}
            detalle={d ? 'Mayoría relativa' : null}
            pendiente="La integración de este distrito en el congreso local aún no está verificada con una fuente oficial."
            fuente={d ? { texto: 'Cámara de Diputados · SEDIA (integración de congresos estatales)', url: congreso.fuente_url } : null}
            destacado={Boolean(d)}
          >
            {d && congreso?.termino && <EstatusElectoral termino={congreso.termino} />}
          </TarjetaFuncionario>
        )
      })}

      <Subtitulo>{variosFed ? 'Tus diputados federales' : 'Tu diputado(a) federal'}</Subtitulo>
      {federales.length === 0 && <p className="text-sm text-slate-500">No encontramos el distrito federal de este municipio.</p>}
      {federales.map((d) => (
        <TarjetaDiputado key={d.id} diputado={d} destacado />
      ))}
      {federales.length > 0 && <EstatusElectoral termino={TERMINO_DIPUTADOS_FEDERALES} />}

      {(variosFed || variosLoc) && (
        <p className="flex gap-2 rounded-2xl bg-sol-soft p-3 text-sm text-amber-800">
          <Info className="mt-0.5 size-4 shrink-0" />
          <span>
            Este municipio está dividido en {variosFed && <b>{federales.length} distritos federales</b>}
            {variosFed && variosLoc && ' y '}
            {variosLoc && <b>{distLoc.length} distritos locales</b>}. Los tuyos dependen de tu sección electoral, que viene en tu
            credencial del INE.
          </span>
        </p>
      )}

      <Boton onClick={onVerEstado}>Ver gobierno y congreso de {nombreEntidad(cve)} →</Boton>
    </div>
  )
}

/* ============================== COMUNES ============================== */
function Fuentes({ datos, q }) {
  const f = (iso) => (iso ? fechaLarga(iso) : '')
  return (
    <div className="flex gap-2 rounded-2xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-500">
      <Info className="mt-0.5 size-3.5 shrink-0" />
      <div className="space-y-1">
        {q.gobernadores && (
          <p>
            <b>Gobernantes:</b> {q.gobernadores.fuente}, consultado el {f(q.gobernadores.fecha_consulta)}.
          </p>
        )}
        <p>
          <b>Diputados federales:</b> {datos.fuente}, consultado el {f(datos.fecha_consulta)}. <b>Distritos:</b> INE (marco
          cartográfico 2023).
        </p>
        {q.locales && (
          <p>
            <b>Diputados locales:</b> {q.locales.fuente}, consultado el {f(q.locales.fecha_consulta)}.
          </p>
        )}
        <p>
          <b>Aspirantes y candidaturas:</b> captura del equipo con fuente por persona. Los aspirantes no son candidaturas oficiales.
        </p>
        <p>Información pública. Alza la Voz no evalúa ni respalda a ningún partido.</p>
      </div>
    </div>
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

function TituloBloque({ icon: Icon, titulo }) {
  return (
    <p className="mb-3 flex items-center gap-1.5 text-xs font-bold tracking-wide text-navy uppercase">
      <Icon className="size-4 text-turquesa-dark" /> {titulo}
    </p>
  )
}

const Subtitulo = ({ children }) => <p className="flex items-center gap-1.5 pt-1 text-xs font-semibold text-slate-500 uppercase"><Users className="size-3.5" /> {children}</p>

const Boton = ({ className, ...props }) => <button className={cx('text-sm font-semibold text-turquesa-dark hover:underline', className)} {...props} />

function Cifra({ valor, texto }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-3">
      <p className="font-display text-3xl font-extrabold text-navy">{valor}</p>
      <p className="text-xs text-slate-500">{texto}</p>
    </div>
  )
}

const Cargando = () => <div className="h-16 animate-pulse rounded-2xl bg-slate-100" />
