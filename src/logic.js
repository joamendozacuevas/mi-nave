// Lógica pura (sin React): fechas, recordatorios y validación del respaldo.
export const ACEITE_INICIAL = { fecha: '2026-12-15', km: 320000, proxFecha: '2027-06-01', proxKm: 325000 }

export const estadoInicial = () => ({ km: 319994, tareas: {}, revisionNivel: null, aceite: { ...ACEITE_INICIAL } })

const dos = (n) => String(n).padStart(2, '0')
/** Fecha local AAAA-MM-DD (toISOString usaría UTC y en Chile cambiaría de día en la noche). */
export const isoLocal = (d = new Date()) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`

export const diasEntre = (desde, hasta) => Math.round((Date.parse(hasta) - Date.parse(desde)) / 86400000)

export function sumarMeses(iso, meses) {
  const [a, m, d] = iso.split('-').map(Number)
  const ultimo = new Date(a, m - 1 + meses + 1, 0).getDate()
  return isoLocal(new Date(a, m - 1 + meses, Math.min(d, ultimo)))
}

export const nivelPendiente = (revision, hoy) => !revision || revision.slice(0, 7) < hoy.slice(0, 7)

export function estadoCambioAceite(aceite, km, hoy) {
  const dias = diasEntre(hoy, aceite.proxFecha)
  const kms = aceite.proxKm - km
  const nivel = dias <= 0 || kms <= 0 ? 'vencido' : dias <= 30 || kms <= 500 ? 'pronto' : 'ok'
  return { nivel, dias, kms }
}

const esFecha = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s))
const esKm = (n) => Number.isFinite(n) && n >= 0 && n < 10_000_000
const ESTADOS_OK = ['Pendiente', 'En Cotización', 'Agendado', 'Completado']

/** Acepta solo campos conocidos; lanza error si el archivo no es un respaldo. */
export function normalizar(dato) {
  if (!dato || typeof dato !== 'object' || !esKm(dato.km) || !dato.tareas || typeof dato.tareas !== 'object')
    throw new Error('El archivo no es un respaldo de Mi Nave.')
  const base = estadoInicial()
  const tareas = {}
  for (const [id, t] of Object.entries(dato.tareas)) {
    if (!t || typeof t !== 'object') continue
    const limpio = {}
    if (ESTADOS_OK.includes(t.estado)) limpio.estado = t.estado
    for (const k of ['apuntes', 'fecha', 'costoEstimado', 'costoReal'])
      if (typeof t[k] === 'string' || typeof t[k] === 'number') limpio[k] = String(t[k])
    tareas[id] = limpio
  }
  const a = dato.aceite
  const aceiteOk = a && esFecha(a.fecha) && esFecha(a.proxFecha) && esKm(a.km) && esKm(a.proxKm)
  return {
    km: dato.km,
    tareas,
    revisionNivel: esFecha(dato.revisionNivel) ? dato.revisionNivel : null,
    aceite: aceiteOk ? { fecha: a.fecha, km: a.km, proxFecha: a.proxFecha, proxKm: a.proxKm } : base.aceite,
  }
}
