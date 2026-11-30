import { ChevronRight, HeartHandshake, Landmark, MapPin, RotateCcw } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { cx, inputClass, PageHeader } from '@/components/ui'
import { ENTIDADES_ORDENADAS, nombreEntidad } from '@/config/entidades'
import Mapa3D from './components/Mapa3D'
import PanelRedApoyo from './components/PanelRedApoyo'
import PanelRepresentantes from './components/PanelRepresentantes'
import { useDiputados, useEstadosGeo, useMunicipioDistritos, useMunicipiosGeo } from './datos'

/**
 * Módulo 4 · Mapa de tu comunidad (Pareja D)
 * Mapa 3D: país → estado → municipio. Muestra a tus diputados federales
 * (datos oficiales del SITL + distritos del INE) y la red de apoyo.
 * La selección vive en la URL (?estado=13&municipio=13048) para poder compartirla.
 */
export default function MapaPage() {
  const [params, setParams] = useSearchParams()
  const [pestana, setPestana] = useState('representantes')

  const seleccion = { estado: params.get('estado'), municipio: params.get('municipio') }

  const { data: estados } = useEstadosGeo()
  const { data: municipios } = useMunicipiosGeo(seleccion.estado)
  const { data: diputados } = useDiputados()
  const { data: distritos } = useMunicipioDistritos()

  const listaMunicipios = useMemo(
    () =>
      (municipios?.features ?? [])
        .map((f) => ({ cvegeo: f.properties.cvegeo, nombre: f.properties.nombre }))
        .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
    [municipios],
  )
  const nombreMunicipio = listaMunicipios.find((m) => m.cvegeo === seleccion.municipio)?.nombre

  function seleccionar({ estado, municipio }) {
    const p = {}
    if (estado) p.estado = estado
    if (estado && municipio) p.municipio = municipio
    setParams(p, { replace: true })
  }

  return (
    <div>
      <PageHeader
        icon={MapPin}
        accent="celeste"
        title="Mapa de tu comunidad"
        subtitle="Explora México en 3D: conoce a quién te representa y encuentra apoyo cerca de ti."
      />

      {/* Migas + selectores (alternativa accesible a tocar el mapa) */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <nav className="flex min-w-0 flex-1 flex-wrap items-center gap-1 text-sm font-semibold" aria-label="Ubicación">
          <Miga activa={!seleccion.estado} onClick={() => seleccionar({})}>
            México
          </Miga>
          {seleccion.estado && (
            <>
              <ChevronRight className="size-4 text-slate-400" />
              <Miga activa={!seleccion.municipio} onClick={() => seleccionar({ estado: seleccion.estado })}>
                {nombreEntidad(seleccion.estado)}
              </Miga>
            </>
          )}
          {seleccion.municipio && (
            <>
              <ChevronRight className="size-4 text-slate-400" />
              <Miga activa>{nombreMunicipio ?? '…'}</Miga>
            </>
          )}
          {seleccion.estado && (
            <button
              onClick={() => seleccionar({})}
              className="ml-1 flex items-center gap-1 rounded-full px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 hover:text-navy"
            >
              <RotateCcw className="size-3.5" /> Reiniciar
            </button>
          )}
        </nav>

        <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:min-w-[440px]">
          <select
            aria-label="Estado"
            value={seleccion.estado ?? ''}
            onChange={(e) => seleccionar({ estado: e.target.value || null })}
            className={cx(inputClass, 'py-2.5')}
          >
            <option value="">Elige un estado</option>
            {ENTIDADES_ORDENADAS.map((e) => (
              <option key={e.cve} value={e.cve}>
                {e.nombre}
              </option>
            ))}
          </select>
          <select
            aria-label="Municipio"
            value={seleccion.municipio ?? ''}
            disabled={!seleccion.estado}
            onChange={(e) => seleccionar({ estado: seleccion.estado, municipio: e.target.value || null })}
            className={cx(inputClass, 'py-2.5')}
          >
            <option value="">{seleccion.estado ? 'Elige tu municipio' : 'Primero un estado'}</option>
            {listaMunicipios.map((m) => (
              <option key={m.cvegeo} value={m.cvegeo}>
                {m.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_400px]">
        <div className="h-[55vh] min-h-[360px] lg:h-[680px]">
          <Mapa3D estados={estados} municipios={municipios} seleccion={seleccion} onSelect={seleccionar} />
        </div>

        <aside className="rounded-3xl border border-slate-200/70 bg-white shadow-soft lg:h-[680px] lg:overflow-hidden">
          <div className="flex gap-1 border-b border-slate-100 p-2" role="tablist">
            <Pestana activa={pestana === 'representantes'} onClick={() => setPestana('representantes')} icon={Landmark}>
              Representantes
            </Pestana>
            <Pestana activa={pestana === 'apoyo'} onClick={() => setPestana('apoyo')} icon={HeartHandshake}>
              Red de apoyo
            </Pestana>
          </div>
          <div className="p-4 lg:h-[calc(680px-57px)] lg:overflow-y-auto">
            {pestana === 'representantes' ? (
              <PanelRepresentantes
                seleccion={seleccion}
                nombreMunicipio={nombreMunicipio}
                datos={diputados}
                distritosMun={distritos?.municipios}
                onSelect={seleccionar}
              />
            ) : (
              <PanelRedApoyo cve={seleccion.estado} />
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}

function Miga({ activa, onClick, children }) {
  return onClick && !activa ? (
    <button onClick={onClick} className="rounded-full px-2 py-1 text-slate-500 hover:bg-slate-100 hover:text-navy">
      {children}
    </button>
  ) : (
    <span className="rounded-full bg-navy px-3 py-1 text-white">{children}</span>
  )
}

function Pestana({ activa, onClick, icon: Icon, children }) {
  return (
    <button
      role="tab"
      aria-selected={activa}
      onClick={onClick}
      className={cx(
        'flex flex-1 items-center justify-center gap-1.5 rounded-2xl px-3 py-2.5 text-sm font-semibold transition',
        activa ? 'bg-navy text-white' : 'text-slate-500 hover:bg-slate-100 hover:text-navy',
      )}
    >
      <Icon className="size-4" /> {children}
    </button>
  )
}
