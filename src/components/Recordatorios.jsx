import { useState } from 'react'
import { Check, Droplet } from 'lucide-react'
import { estadoCambioAceite, isoLocal, nivelPendiente, sumarMeses } from '../logic.js'

const fecha = (iso) => iso.split('-').reverse().join('/')
const km = (n) => n.toLocaleString('es-CL') + ' km'

export function Nivel({ datos, setDatos }) {
  const hoy = isoLocal()
  const pendiente = nivelPendiente(datos.revisionNivel, hoy)
  return (
    <div className="rounded-lg border border-borde p-3">
      <p className="text-sm font-medium">{pendiente ? 'Falta la revisión de este mes' : 'Revisado este mes'}</p>
      <p className="mb-2 text-xs text-slate-400">{datos.revisionNivel ? `Última revisión: ${fecha(datos.revisionNivel)}` : 'Sin revisiones registradas'}</p>
      {pendiente
        ? <button className="boton !border-honda bg-honda" onClick={() => setDatos((s) => ({ ...s, revisionNivel: hoy }))}><Check size={14} /> Marcar revisión de este mes</button>
        : <button className="boton" onClick={() => setDatos((s) => ({ ...s, revisionNivel: null }))}>Deshacer</button>}
    </div>
  )
}

export function Cambio({ datos, setDatos }) {
  const { aceite } = datos
  const { nivel, dias, kms } = estadoCambioAceite(aceite, datos.km, isoLocal())
  const [abierto, setAbierto] = useState(false)
  const [previo, setPrevio] = useState(null)
  const registrar = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const cuando = f.get('fecha'), alKm = Number(f.get('km'))
    setPrevio(aceite)
    setDatos((s) => ({ ...s, km: Math.max(s.km, alKm), aceite: { fecha: cuando, km: alKm, proxFecha: sumarMeses(cuando, 6), proxKm: alKm + 5000 } }))
    setAbierto(false)
  }
  return (
    <div className="rounded-lg border border-borde p-3">
      <p className="text-sm font-medium">Próximo cambio: {fecha(aceite.proxFecha)} o {km(aceite.proxKm)}</p>
      <p className={`text-xs ${nivel === 'ok' ? 'text-slate-400' : 'text-amber-300'}`}>
        {nivel === 'vencido' ? 'Vencido: ya toca cambiarlo' : `Faltan ${dias} días o ${km(kms)}`}
      </p>
      <p className="mb-2 text-xs text-slate-400">Último: {fecha(aceite.fecha)} a los {km(aceite.km)}</p>
      {abierto ? (
        <form onSubmit={registrar} className="grid grid-cols-2 gap-2">
          <input name="fecha" type="date" required defaultValue={isoLocal()} max={isoLocal()} className="campo" aria-label="Fecha del cambio" />
          <input name="km" type="number" required min={aceite.km} max={9999999} defaultValue={datos.km} className="campo" aria-label="Kilometraje del cambio" />
          <button className="boton !border-honda bg-honda">Guardar</button>
          <button type="button" className="boton" onClick={() => setAbierto(false)}>Cancelar</button>
          <p className="col-span-2 text-xs text-slate-400">El siguiente queda a 6 meses o 5.000 km.</p>
        </form>
      ) : (
        <div className="flex gap-2">
          <button className="boton" onClick={() => setAbierto(true)}><Droplet size={14} /> Registrar cambio de aceite</button>
          {previo && <button className="boton" onClick={() => { setDatos((s) => ({ ...s, aceite: previo })); setPrevio(null) }}>Deshacer</button>}
        </div>
      )}
    </div>
  )
}
