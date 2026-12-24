import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { CATEGORIAS, COLOR_COMPLETADO, ESTADOS, PRIORIDADES, TAREAS } from '../data.js'
import { Nivel, Cambio } from './Recordatorios.jsx'

export const estadoDe = (t, datos) => datos.tareas[t.id]?.estado ?? t.estadoInicial ?? 'Pendiente'
export const colorDe = (t, datos) => (estadoDe(t, datos) === 'Completado' ? COLOR_COMPLETADO : PRIORIDADES[t.prioridad].color)
const pesos = (n) => '$' + Number(n || 0).toLocaleString('es-CL')

function Campo({ etiqueta, children }) {
  return <label className="block text-xs text-slate-400">{etiqueta}<div className="mt-1 text-slate-100">{children}</div></label>
}

function Detalle({ t, datos, setDatos }) {
  const d = datos.tareas[t.id] ?? {}
  const poner = (campo, valor) => setDatos((s) => ({ ...s, tareas: { ...s.tareas, [t.id]: { ...s.tareas[t.id], [campo]: valor } } }))
  const costo = (campo, inicial) => (
    <input className="campo" inputMode="numeric" placeholder="0" value={d[campo] ?? inicial ?? ''}
      onChange={(e) => poner(campo, e.target.value.replace(/\D/g, ''))} />
  )
  return (
    <div className="space-y-3 border-t border-borde p-3">
      <p className="text-xs text-slate-400">Zona: {t.zona}</p>
      <p className="text-sm leading-relaxed">{t.notas}</p>
      {t.recurrente === 'nivel' && <Nivel datos={datos} setDatos={setDatos} />}
      {t.recurrente === 'cambio' && <Cambio datos={datos} setDatos={setDatos} />}
      <div className="grid grid-cols-2 gap-2">
        {!t.recurrente && (
          <Campo etiqueta="Estado">
            <select className="campo" value={estadoDe(t, datos)} onChange={(e) => poner('estado', e.target.value)}>
              {ESTADOS.map((e) => <option key={e}>{e}</option>)}
            </select>
          </Campo>
        )}
        <Campo etiqueta="Fecha">
          <input type="date" className="campo" value={d.fecha ?? t.fechaInicial ?? ''} onChange={(e) => poner('fecha', e.target.value)} />
        </Campo>
        <Campo etiqueta="Costo estimado (CLP)">{costo('costoEstimado')}</Campo>
        <Campo etiqueta="Costo real (CLP)">{costo('costoReal', t.costoRealInicial)}</Campo>
      </div>
      <Campo etiqueta="Mis notas">
        <textarea className="campo" rows={2} value={d.apuntes ?? ''} placeholder="Cotizaciones, taller, síntomas…" onChange={(e) => poner('apuntes', e.target.value)} />
      </Campo>
    </div>
  )
}

export default function Tareas({ datos, setDatos, seleccion, onSelect, filtros, setFiltros }) {
  const refs = useRef({})
  useEffect(() => { refs.current[seleccion]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [seleccion])

  const visibles = filtrar(datos, filtros)
  const pendientes = TAREAS.filter((t) => estadoDe(t, datos) !== 'Completado')
  const estimado = pendientes.reduce((s, t) => s + Number(datos.tareas[t.id]?.costoEstimado || 0), 0)
  const gastado = TAREAS.reduce((s, t) => s + Number(datos.tareas[t.id]?.costoReal ?? t.costoRealInicial ?? 0), 0)
  const selector = (campo, todas, opciones) => (
    <select className="campo" aria-label={todas} value={filtros[campo]} onChange={(e) => setFiltros({ ...filtros, [campo]: e.target.value })}>
      <option value="">{todas}</option>
      {opciones.map(([v, n]) => <option key={v} value={v}>{n}</option>)}
    </select>
  )

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        {selector('categoria', 'Toda categoría', CATEGORIAS.map((c) => [c, c]))}
        {selector('prioridad', 'Toda prioridad', Object.entries(PRIORIDADES).map(([k, p]) => [k, p.nombre]))}
      </div>
      <p className="text-xs text-slate-400">Por gastar (estimado): <b className="text-slate-200">{pesos(estimado)}</b> · Gastado: <b className="text-slate-200">{pesos(gastado)}</b></p>
      {visibles.length === 0 && <p className="py-6 text-center text-sm text-slate-400">No hay tareas con esos filtros.</p>}
      {visibles.map((t) => {
        const activo = t.id === seleccion
        const estado = estadoDe(t, datos)
        return (
          <article key={t.id} ref={(el) => (refs.current[t.id] = el)} className={`rounded-xl border bg-panel ${activo ? 'border-honda' : 'border-borde'}`}>
            <button onClick={() => onSelect(activo ? null : t.id)} aria-expanded={activo} className="flex w-full cursor-pointer items-center gap-3 p-3 text-left">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white" style={{ background: colorDe(t, datos) }}>{TAREAS.indexOf(t) + 1}</span>
              <span className="min-w-0 flex-1">
                <span className={`block text-sm font-medium ${estado === 'Completado' ? 'text-slate-400' : ''}`}>{t.titulo}</span>
                <span className="block text-xs text-slate-400">{t.categoria} · {t.recurrente ? 'Recurrente' : estado}</span>
              </span>
              <ChevronDown size={16} className={`shrink-0 transition-transform ${activo ? 'rotate-180' : ''}`} />
            </button>
            {activo && <Detalle t={t} datos={datos} setDatos={setDatos} />}
          </article>
        )
      })}
    </div>
  )
}

export function filtrar(datos, f) {
  const orden = Object.keys(PRIORIDADES)
  return TAREAS
    .filter((t) => (!f.categoria || t.categoria === f.categoria) && (!f.prioridad || t.prioridad === f.prioridad))
    .sort((a, b) => (estadoDe(a, datos) === 'Completado') - (estadoDe(b, datos) === 'Completado') || orden.indexOf(a.prioridad) - orden.indexOf(b.prioridad))
}
