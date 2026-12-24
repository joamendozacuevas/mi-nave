import { useEffect, useState } from 'react'
import { estadoInicial, normalizar } from './logic.js'

const CLAVE = 'mi-nave:v1'

function cargar() {
  try {
    const crudo = localStorage.getItem(CLAVE)
    if (crudo) return normalizar(JSON.parse(crudo))
  } catch { /* sin datos o ilegibles: se parte de cero */ }
  return estadoInicial()
}

export function useStore() {
  const [datos, setDatos] = useState(cargar)
  const [errorGuardado, setError] = useState(false)
  useEffect(() => {
    try { localStorage.setItem(CLAVE, JSON.stringify(datos)); setError(false) } catch { setError(true) }
  }, [datos])
  return [datos, setDatos, errorGuardado]
}
