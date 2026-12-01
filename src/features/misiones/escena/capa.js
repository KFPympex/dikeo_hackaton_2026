import { createContext, useContext } from 'react'

/**
 * Contenedor fijo para los elementos <Html> de drei (pines y globo de DIKEO).
 * Sin él, drei cambia de contenedor cuando se conectan los eventos del
 * canvas y algunos pines se quedan vacíos.
 */
export const CapaHtml = createContext(null)
export const useCapaHtml = () => useContext(CapaHtml)
