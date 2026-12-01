import confetti from 'canvas-confetti'
import { Box, Layers, LocateFixed, Minus, Plus, RotateCcw, RotateCw, Sparkles, Trophy } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { cx, Mascota } from '@/components/ui'
import { useAuth } from '@/context/AuthProvider'
import Mapa2D from './components/Mapa2D'
import PanelZona from './components/PanelZona'
import { ETIQUETA_ESTADO, ICONOS } from './escena/iconos'
import { guardarVisto, leerVisto, useProgresoMisiones } from './progreso'
import { CONSEJOS } from './zonas'

// three.js + la escena se descargan solo al abrir el mapa
const Escena = lazy(() => import('./escena/Escena'))

function soportaWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')))
  } catch {
    return false
  }
}

/** Si la escena 3D falla, se muestra la vista 2D en su lugar. */
class LimiteError3D extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) {
    return { error }
  }
  componentDidCatch(error) {
    console.error('[Mapa de Misiones] Error en la escena 3D:', error)
    this.props.onError?.(error)
  }
  render() {
    return this.state.error ? null : this.props.children
  }
}

function mensajeDikeo({ zonas, actual, todoCompleto }, nuevo) {
  if (nuevo) return nuevo
  if (todoCompleto) return '¡Completaste todo el mapa! Eres Guardián/a de Dikeo 🏅'
  const z = zonas[actual]
  if (!z) return null
  if (z.estado === 'en_progreso') {
    const faltan = z.misiones.filter((m) => !m.hecha && !m.opcional).length
    return `¡Vas muy bien! Te ${faltan === 1 ? 'falta 1 misión' : `faltan ${faltan} misiones`} en ${z.lugar}.`
  }
  if (actual === 0) return '¡Hola! Soy DIKEO 👋 Toca el Palacio de Justicia para empezar.'
  return `¡Sigue el camino naranja hasta ${z.lugar}!`
}

/**
 * Mapa de Misiones: ciudad 3D con cinco zonas, conectada al progreso real
 * (Supabase con sesión; este dispositivo como invitado).
 */
export default function MisionesPage() {
  const { profile, user } = useAuth()
  const progreso = useProgresoMisiones()
  const { zonas, actual, completadas, cargando, error, userId } = progreso
  const [params, setParams] = useSearchParams()
  const seleccion = params.get('zona')
  const zonaSel = zonas.find((z) => z.id === seleccion) ?? null

  const webgl = useMemo(() => soportaWebGL(), [])
  const [vista, setVista] = useState(() => (webgl ? '3d' : '2d'))
  const [fallo3D, setFallo3D] = useState(false)
  const usar3D = vista === '3d' && webgl && !fallo3D
  const escena = useRef()

  // ---- DIKEO: dónde estaba la última vez y a dónde debe caminar ----
  const [dikeo, setDikeo] = useState(null) // { desde, hacia }
  const [aviso, setAviso] = useState(null)
  const [consejo, setConsejo] = useState(null)
  const [celebrar, setCelebrar] = useState(0)

  useEffect(() => {
    if (cargando) return
    const visto = leerVisto(userId)
    const desde = Math.min(visto?.pos ?? 0, actual)
    setDikeo({ desde, hacia: actual })

    // Zonas recién completadas → confeti
    const antes = new Set(visto?.completadas ?? [])
    const nuevas = zonas.filter((z) => z.estado === 'completada' && !antes.has(z.id))
    if (visto && nuevas.length > 0) {
      confetti({ particleCount: 140, spread: 90, origin: { y: 0.55 }, colors: ['#354f98', '#ce6d33', '#f5b301', '#ffffff'] })
      setCelebrar((c) => c + 1)
      setAviso(
        desde < actual
          ? `¡Completaste ${nuevas.at(-1).nombre}! Se desbloqueó ${zonas[actual].nombre}. ¡Vamos!`
          : `¡Completaste ${nuevas.at(-1).nombre}! 🏅`,
      )
    } else if (desde < actual) {
      setAviso(`¡Se desbloqueó ${zonas[actual].nombre}! ¡Vamos!`)
    }
    // Si no hay animación pendiente se guarda de inmediato
    if (desde === actual || !webgl) {
      guardarVisto(userId, { pos: actual, completadas: zonas.filter((z) => z.estado === 'completada').map((z) => z.id) })
    }
  }, [cargando, actual, zonas, userId, webgl])

  const alLlegarDikeo = useCallback(() => {
    guardarVisto(userId, { pos: actual, completadas: zonas.filter((z) => z.estado === 'completada').map((z) => z.id) })
    setDikeo((d) => (d ? { ...d, desde: d.hacia } : d))
  }, [userId, actual, zonas])

  // En la vista 2D no hay caminata: se da por llegada
  useEffect(() => {
    if (!usar3D && dikeo && dikeo.desde !== dikeo.hacia) alLlegarDikeo()
  }, [usar3D, dikeo, alLlegarDikeo])

  // El aviso de desbloqueo se borra después de un rato
  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(null), 7000)
    return () => clearTimeout(t)
  }, [aviso])

  const seleccionar = useCallback(
    (id) => setParams(id ? { zona: id } : {}, { replace: true }),
    [setParams],
  )

  const tocarDikeo = useCallback(() => {
    setAviso(null)
    setConsejo((i) => CONSEJOS[(CONSEJOS.indexOf(i) + 1) % CONSEJOS.length])
  }, [])

  const mensaje = consejo ?? mensajeDikeo(progreso, aviso)
  const xp = profile?.xp ?? 0

  return (
    <div className="space-y-6">
      {/* ---------- Mapa ---------- */}
      <section
        aria-label="Mapa de Misiones"
        className="relative -mx-2 h-[calc(100dvh-12.5rem)] min-h-[460px] overflow-clip rounded-[2rem] bg-[#bfe6ff] shadow-lift ring-1 ring-slate-200/70 sm:mx-0 lg:h-[680px]"
      >
        {cargando || !dikeo ? (
          <CargandoMapa texto="Preparando tu mapa…" />
        ) : usar3D ? (
          <LimiteError3D onError={() => setFallo3D(true)}>
            <Suspense fallback={<CargandoMapa texto="Construyendo la ciudad…" />}>
              <Escena
                ref={escena}
                zonas={zonas}
                actual={actual}
                seleccion={seleccion}
                onSeleccionar={seleccionar}
                dikeo={dikeo}
                onDikeoLlega={alLlegarDikeo}
                onTocarDikeo={tocarDikeo}
                mensaje={mensaje}
                celebrar={celebrar}
                onError={() => setFallo3D(true)}
              />
            </Suspense>
          </LimiteError3D>
        ) : (
          <Mapa2D zonas={zonas} actual={actual} seleccion={seleccion} onSeleccionar={seleccionar} />
        )}

        {/* HUD superior */}
        <div className="pointer-events-none absolute inset-x-2 top-2 z-20 flex items-start justify-between gap-2 sm:inset-x-3 sm:top-3">
          <div className="pointer-events-auto flex items-center gap-2.5 rounded-2xl bg-white/92 py-2 pr-3.5 pl-2 shadow-soft backdrop-blur">
            <Mascota pose={progreso.todoCompleto ? 'saluda' : 'principal'} className="size-11 -my-1" />
            <div className="leading-tight">
              <h1 className="font-display text-sm font-extrabold text-navy sm:text-base">Mapa de Misiones</h1>
              <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <span className="flex items-center gap-0.5">
                  <Trophy className="size-3 text-dikeo-naranja" /> {completadas}/{zonas.length} zonas
                </span>
                <span className="flex items-center gap-0.5 text-violeta">
                  <Sparkles className="size-3" /> {user ? `${xp} XP` : 'Invitado'}
                </span>
              </p>
            </div>
          </div>

          {webgl && !fallo3D && (
            <button
              type="button"
              onClick={() => setVista((v) => (v === '3d' ? '2d' : '3d'))}
              className="pointer-events-auto flex items-center gap-1.5 rounded-2xl bg-white/92 px-3 py-2.5 text-xs font-bold text-navy shadow-soft backdrop-blur hover:bg-white"
              aria-label={usar3D ? 'Cambiar a vista 2D accesible' : 'Cambiar a vista 3D'}
            >
              {usar3D ? <Layers className="size-4" /> : <Box className="size-4" />}
              {usar3D ? 'Vista 2D' : 'Vista 3D'}
            </button>
          )}
        </div>

        {/* Controles de cámara (táctiles y con teclado) */}
        {usar3D && !cargando && (
          <div
            className={cx(
              'absolute right-2 z-20 flex flex-col gap-1.5 transition-opacity sm:right-3',
              zonaSel ? 'top-16 max-md:opacity-0 max-md:pointer-events-none md:right-[384px]' : 'top-16',
            )}
          >
            {[
              { icono: Plus, etiqueta: 'Acercar', accion: () => escena.current?.zoom(0.72) },
              { icono: Minus, etiqueta: 'Alejar', accion: () => escena.current?.zoom(1.38) },
              { icono: RotateCcw, etiqueta: 'Girar a la izquierda', accion: () => escena.current?.rotar(-Math.PI / 4) },
              { icono: RotateCw, etiqueta: 'Girar a la derecha', accion: () => escena.current?.rotar(Math.PI / 4) },
              { icono: LocateFixed, etiqueta: 'Ver toda la ciudad', accion: () => escena.current?.centrar() },
            ].map(({ icono: Icono, etiqueta, accion }) => (
              <button
                key={etiqueta}
                type="button"
                onClick={accion}
                aria-label={etiqueta}
                title={etiqueta}
                className="grid size-11 place-items-center rounded-2xl bg-white/92 text-navy shadow-soft backdrop-blur transition hover:bg-white active:scale-95"
              >
                <Icono className="size-5" />
              </button>
            ))}
          </div>
        )}

        {/* Mensaje de DIKEO (en celular va aquí; en pantallas grandes, sobre su cabeza) */}
        {!zonaSel && !cargando && mensaje && (
          <button
            type="button"
            onClick={tocarDikeo}
            className={cx(
              'absolute inset-x-2 bottom-[4.6rem] z-20 flex items-center gap-2.5 rounded-2xl bg-white/95 p-2 pr-3 text-left shadow-soft backdrop-blur sm:bottom-[5rem]',
              usar3D ? 'md:hidden' : 'md:right-auto md:left-3 md:max-w-sm',
            )}
            aria-live="polite"
          >
            <Mascota pose={aviso || progreso.todoCompleto ? 'saluda' : consejo ? 'curioso' : 'principal'} className="size-12 shrink-0 -my-1" />
            <span className="font-display text-[15px] leading-snug font-medium text-navy">{mensaje}</span>
          </button>
        )}

        {/* Selector rápido de zonas */}
        {!zonaSel && !cargando && (
          <nav aria-label="Ir a una zona" className="absolute inset-x-2 bottom-2 z-20 flex justify-center sm:bottom-3">
            <ol className="flex gap-1.5 rounded-2xl bg-white/92 p-1.5 shadow-soft backdrop-blur">
              {zonas.map((z) => {
                const Icono = ICONOS[z.icono]
                return (
                  <li key={z.id}>
                    <button
                      type="button"
                      onClick={() => seleccionar(z.id)}
                      aria-label={`Zona ${z.numero}: ${z.nombre}, ${ETIQUETA_ESTADO[z.estado]}`}
                      className={cx(
                        'relative grid size-11 place-items-center rounded-xl transition active:scale-95',
                        z.estado === 'bloqueada' && 'bg-slate-100 text-slate-400',
                        (z.estado === 'disponible' || z.estado === 'en_progreso') && 'bg-dikeo-azul text-white',
                        z.estado === 'completada' && 'bg-amber-100 text-amber-600',
                      )}
                    >
                      <Icono className="size-5" />
                      <span className="absolute -top-1 -right-1 grid size-4.5 place-items-center rounded-full bg-white text-[10px] font-extrabold text-dikeo-azul shadow">
                        {z.numero}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </nav>
        )}

        <AnimatePresence>
          {zonaSel && (
            <PanelZona
              key={zonaSel.id}
              zona={zonaSel}
              zonaAnterior={zonas[zonaSel.numero - 2]}
              onCerrar={() => seleccionar(null)}
            />
          )}
        </AnimatePresence>

        {(error || fallo3D) && (
          <p className="absolute top-20 left-1/2 z-20 w-[90%] max-w-sm -translate-x-1/2 rounded-2xl bg-amber-50 px-3 py-2 text-center text-xs font-semibold text-amber-800 shadow">
            {error ? 'No pudimos cargar tu progreso en línea. Revisa tu conexión.' : 'Tu dispositivo no pudo mostrar el 3D; te mostramos la vista 2D.'}
          </p>
        )}
      </section>

      {/* ---------- Cómo funciona ---------- */}
      <section className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <div className="tarjeta p-5">
          <h2 className="text-2xl font-bold text-navy">¿Cómo se juega?</h2>
          <ol className="mt-3 space-y-2 text-sm text-slate-600">
            <li>
              <b className="text-navy">1.</b> Toca un edificio o su número para ver sus misiones.
            </li>
            <li>
              <b className="text-navy">2.</b> Completa las misiones con al menos 60 % de aciertos.
            </li>
            <li>
              <b className="text-navy">3.</b> Al terminar una zona se desbloquea la siguiente y DIKEO camina hasta ella.
            </li>
          </ol>
          {!user && (
            <p className="mt-3 rounded-2xl bg-dikeo-naranja-soft p-3 text-sm text-navy">
              Tu avance se guarda en este dispositivo.{' '}
              <Link to="/login" className="font-bold text-dikeo-naranja hover:underline">
                Inicia sesión
              </Link>{' '}
              para sumar XP y no perderlo.
            </p>
          )}
        </div>
        <Link
          to="/logros"
          className="group relative flex items-center gap-4 overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-sol to-dikeo-naranja p-5 pr-28 text-white shadow-lift transition hover:-translate-y-0.5"
        >
          <Mascota pose="saluda" className="absolute -right-1 -bottom-3 w-28" />
          <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/20 ring-2 ring-white/30">
            <Trophy className="size-6" />
          </div>
          <div>
            <p className="font-display text-xl font-semibold">Mis logros</p>
            <p className="text-sm text-white/90">Medallas, estrellas e insignias.</p>
          </div>
        </Link>
      </section>
    </div>
  )
}

function CargandoMapa({ texto }) {
  return (
    <div className="absolute inset-0 grid place-items-center" role="status">
      <div className="flex flex-col items-center gap-3">
        <Mascota pose="duerme" className="w-28 animate-float" />
        <p className="font-display text-lg font-bold text-dikeo-azul">{texto}</p>
        <div className="h-2 w-40 overflow-hidden rounded-full bg-white/70">
          <div className="carga-barra h-full w-1/3 rounded-full bg-dikeo-naranja" />
        </div>
      </div>
    </div>
  )
}
