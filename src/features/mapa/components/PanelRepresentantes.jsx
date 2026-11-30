import { Building2, Info, Landmark, MapPin, Scale, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Spinner } from '@/components/ui'
import { nombreEntidad } from '@/config/entidades'
import { useAyuntamientos, useDiputadosLocales, useDistritosLocales, useGobernadores, usePresidentesMunicipales } from '../datos'
import { fechaLarga, TERMINO_DIPUTADOS_FEDERALES } from '../electoral'
import EstatusElectoral from './EstatusElectoral'
import TarjetaDiputado from './TarjetaDiputado'
import TarjetaFuncionario from './TarjetaFuncionario'

const partidoCorto = (p) => (p ? (/^morena$/i.test(p) ? 'Morena' : p) : null)
const anio = (iso) => iso?.slice(0, 4)

/**
 * Información de representantes según el nivel elegido en el mapa:
 *   país → composición de la Cámara
 *   estado → gobierno estatal, congreso local y diputados federales
 *   municipio → gobierno municipal, diputación local y diputación federal
 */
export default function PanelRepresentantes({ seleccion, nombreMunicipio, datos, distritosMun, onSelect }) {
  const { data: gobernadores } = useGobernadores()
  const { data: locales } = useDiputadosLocales()
  const { data: distritosLocales } = useDistritosLocales()
  const { data: ayuntamientos } = useAyuntamientos()
  const { data: presidentes } = usePresidentesMunicipales()

  if (!datos) return <Spinner label="Cargando representantes…" />

  const extra = { gobernadores, locales, distritosLocales, ayuntamientos, presidentes }
  return (
    <div className="space-y-5">
      {seleccion.municipio ? (
        <NivelMunicipio
          {...extra}
          diputados={datos.diputados}
          cve={seleccion.estado}
          cvegeo={seleccion.municipio}
          nombre={nombreMunicipio}
          distritosFed={distritosMun?.[seleccion.municipio] ?? []}
          onVerEstado={() => onSelect({ estado: seleccion.estado, municipio: null })}
        />
      ) : seleccion.estado ? (
        <NivelEstado {...extra} diputados={datos.diputados} cve={seleccion.estado} />
      ) : (
        <NivelPais diputados={datos.diputados} />
      )}

      <Fuentes datos={datos} gobernadores={gobernadores} locales={locales} />
    </div>
  )
}

/* ============================== PAÍS ============================== */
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
      <EstatusElectoral termino={TERMINO_DIPUTADOS_FEDERALES} />
      <p className="rounded-2xl border border-dashed border-turquesa bg-turquesa-soft/50 p-4 text-sm text-navy">
        👆 <b>Toca un estado</b> en el mapa (o elígelo arriba) para ver su gobierno y su congreso. Luego elige tu municipio para
        saber quién te representa.
      </p>
    </>
  )
}

/* ============================== ESTADO ============================== */
function NivelEstado({ diputados, cve, gobernadores, locales }) {
  const [verLocales, setVerLocales] = useState(false)
  const [verFederales, setVerFederales] = useState(false)
  const g = gobernadores?.gobernadores?.[cve]
  const congreso = locales?.estados?.[cve]
  const federalesMR = diputados.filter((d) => d.cve_ent === cve && d.distrito).sort((a, b) => a.distrito - b.distrito)
  const federalesRP = diputados.filter((d) => d.cve_ent === cve && !d.distrito)

  return (
    <>
      <Encabezado icon={MapPin} titulo={nombreEntidad(cve)} subtitulo="Gobierno y representantes" />

      <Seccion titulo="Gobierno del estado" icon={Building2}>
        {g ? (
          <TarjetaFuncionario
            cargo={g.cargo}
            nombre={g.nombre}
            partido={partidoCorto(g.partido)}
            detalle={`${anio(g.inicio)}–${anio(g.termino)}`}
            trayectoria={g.cargos_previos}
            fuente={{ texto: 'Wikipedia (anexo de gobernantes en funciones)', url: gobernadores.fuente_url }}
            destacado
            abiertaInicial
          >
            <EstatusElectoral termino={g.termino} />
          </TarjetaFuncionario>
        ) : (
          <SpinnerMini />
        )}
      </Seccion>

      <Seccion titulo={`Congreso de ${nombreEntidad(cve)}`} icon={Scale}>
        <ResumenCongreso congreso={congreso} />
        {congreso?.estado !== 'no_disponible' && congreso && (
          <>
            {congreso.termino && <EstatusElectoral termino={congreso.termino} />}
            <button onClick={() => setVerLocales((v) => !v)} className="text-sm font-semibold text-turquesa-dark hover:underline">
              {verLocales ? 'Ocultar' : 'Ver'} {congreso.diputados.length} diputados locales
            </button>
            {verLocales && (
              <div className="space-y-2">
                {[...congreso.diputados]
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
              </div>
            )}
          </>
        )}
      </Seccion>

      <Seccion titulo="Diputados federales" icon={Users}>
        <p className="text-sm text-slate-600">
          {federalesMR.length} distritos federales · {federalesRP.length} plurinominales registrados por el estado
        </p>
        <button onClick={() => setVerFederales((v) => !v)} className="text-sm font-semibold text-turquesa-dark hover:underline">
          {verFederales ? 'Ocultar' : 'Ver'} diputados federales
        </button>
        {verFederales && [...federalesMR, ...federalesRP].map((d) => <TarjetaDiputado key={d.id} diputado={d} />)}
      </Seccion>

      <p className="rounded-2xl border border-dashed border-turquesa bg-turquesa-soft/50 p-3 text-sm text-navy">
        👆 Elige tu <b>municipio</b> en el mapa para ver a tu presidencia municipal y a tus diputados local y federal.
      </p>
    </>
  )
}

function ResumenCongreso({ congreso }) {
  if (!congreso) return <SpinnerMini />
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

/* ============================== MUNICIPIO ============================== */
function NivelMunicipio({ diputados, cve, cvegeo, nombre, distritosFed, onVerEstado, locales, distritosLocales, ayuntamientos, presidentes }) {
  const federales = distritosFed.map(([dis]) => diputados.find((d) => d.cve_ent === cve && d.distrito === dis)).filter(Boolean)
  const congreso = locales?.estados?.[cve]
  const distLoc = distritosLocales?.municipios?.[cvegeo]?.locales ?? []
  const ayto = ayuntamientos?.ayuntamientos?.[cvegeo]
  const presidente = presidentes?.municipios?.[cvegeo]
  const variosFed = federales.length > 1
  const variosLoc = distLoc.length > 1

  return (
    <>
      <Encabezado icon={MapPin} titulo={nombre ?? 'Municipio'} subtitulo={nombreEntidad(cve)} />

      {/* 1. Gobierno municipal */}
      <Seccion titulo="Gobierno municipal" icon={Building2}>
        <TarjetaFuncionario
          cargo={presidente?.cargo ?? (ayto?.sistema === 'normativo_indigena' ? 'Autoridad municipal' : 'Presidencia municipal')}
          nombre={presidente?.nombre ?? null}
          partido={presidente?.partido}
          detalle={presidente?.periodo}
          pendiente="Todavía no capturamos el nombre de quien encabeza este ayuntamiento con una fuente oficial actualizada. Consulta el sitio del ayuntamiento."
          fuente={presidente ? { texto: `Sitio oficial del ayuntamiento (consultado ${fechaLarga(presidente.fecha_consulta)})`, url: presidente.fuente_url } : null}
          enlaces={ayto?.web ? [{ texto: 'Sitio del ayuntamiento', url: ayto.web }] : []}
          destacado={Boolean(presidente)}
          abiertaInicial
        >
          <EstatusElectoral termino={ayto?.termino_estimado} estimado={!presidente} sistemaIndigena={ayto?.sistema === 'normativo_indigena'} />
        </TarjetaFuncionario>
      </Seccion>

      {/* 2. Diputación local */}
      <Seccion titulo={variosLoc ? 'Tus diputados locales' : 'Tu diputado(a) local'} icon={Scale}>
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
              abiertaInicial={!variosLoc}
            >
              {d && congreso?.termino && <EstatusElectoral termino={congreso.termino} />}
            </TarjetaFuncionario>
          )
        })}
      </Seccion>

      {/* 3. Diputación federal */}
      <Seccion titulo={variosFed ? 'Tus diputados federales' : 'Tu diputado(a) federal'} icon={Users}>
        {federales.length === 0 && <p className="text-sm text-slate-500">No encontramos el distrito federal de este municipio.</p>}
        {federales.map((d, i) => (
          <TarjetaDiputado key={d.id} diputado={d} destacado abiertaInicial={!variosFed && i === 0} />
        ))}
        {federales.length > 0 && <EstatusElectoral termino={TERMINO_DIPUTADOS_FEDERALES} />}
      </Seccion>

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

      <button onClick={onVerEstado} className="text-sm font-semibold text-turquesa-dark hover:underline">
        Ver gobierno y congreso de {nombreEntidad(cve)} →
      </button>
    </>
  )
}

/* ============================== COMUNES ============================== */
function Fuentes({ datos, gobernadores, locales }) {
  const f = (iso) => (iso ? fechaLarga(iso) : '')
  return (
    <div className="flex gap-2 rounded-2xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-500">
      <Info className="mt-0.5 size-3.5 shrink-0" />
      <div className="space-y-1">
        <p>
          <b>Diputados federales:</b> {datos.fuente}, consultado el {f(datos.fecha_consulta)}. <b>Distritos:</b> INE (marco
          cartográfico 2023).
        </p>
        {locales && (
          <p>
            <b>Diputados locales:</b> {locales.fuente}, consultado el {f(locales.fecha_consulta)}.
          </p>
        )}
        {gobernadores && (
          <p>
            <b>Gobernantes:</b> {gobernadores.fuente}, consultado el {f(gobernadores.fecha_consulta)}.
          </p>
        )}
        <p>Información pública. Alza la Voz no evalúa ni respalda a ningún partido, y no publica aspirantes: solo candidaturas oficiales.</p>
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

function Seccion({ titulo, icon: Icon, children }) {
  return (
    <section>
      <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase">
        <Icon className="size-3.5" /> {titulo}
      </p>
      <div className="space-y-2">{children}</div>
    </section>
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

function SpinnerMini() {
  return <div className="h-16 animate-pulse rounded-2xl bg-slate-100" />
}
