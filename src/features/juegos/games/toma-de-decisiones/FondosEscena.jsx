const MAPAS = import.meta.glob('./assets/mapas/*.jpg', { eager: true, import: 'default' })

/**
 * Renderiza el mapa ilustrado correspondiente a cada una de las 8 escenas.
 */
export function Fondo({ escena }) {
  const img = MAPAS[`./assets/mapas/${escena}.jpg`]
  if (!img) return null

  return (
    <img
      src={img}
      alt={`Mapa ${escena}`}
      className="pointer-events-none absolute inset-0 h-full w-full object-fill"
    />
  )
}
