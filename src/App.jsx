import { useRef, useState } from 'react'
import { AlertTriangle, Download, Upload } from 'lucide-react'
import Car3D from './components/Car3D.jsx'
import Tareas, { colorDe, estadoDe, filtrar } from './components/Tareas.jsx'
import { Cambio, Nivel } from './components/Recordatorios.jsx'
import Ficha, { BotonCopiar } from './components/Ficha.jsx'
import { TAREAS, VEHICULO } from './data.js'
import { diasEntre, estadoCambioAceite, isoLocal, nivelPendiente, normalizar } from './logic.js'
import { useStore } from './useStore.js'

const TABS = ['Pendientes', 'Recordatorios', 'Ficha']

function Kilometraje({ valor, onCambio }) {
  const [texto, setTexto] = useState(null)
  const guardar = () => {
    const n = Number(texto?.replace(/\D/g, ''))
    if (texto && n > 0 && n < 10_000_000) onCambio(n)
    setTexto(null)
  }
  return (
    <label className="flex items-center gap-1.5 text-xs text-slate-400">
      Km
      <input className="campo !w-28 font-mono" inputMode="numeric" aria-label="Kilometraje actual"
        value={texto ?? valor.toLocaleString('es-CL')}
        onFocus={(e) => e.target.select()} onChange={(e) => setTexto(e.target.value.replace(/\D/g, ''))}
        onBlur={guardar} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
    </label>
  )
}

function alertas(datos) {
  const hoy = isoLocal()
  const lista = []
  const c = estadoCambioAceite(datos.aceite, datos.km, hoy)
  if (c.nivel !== 'ok') lista.push({ id: 'cambio-aceite', texto: c.nivel === 'vencido' ? 'Cambio de aceite vencido' : `Cambio de aceite en ${c.dias} días o ${c.kms.toLocaleString('es-CL')} km` })
  if (nivelPendiente(datos.revisionNivel, hoy)) lista.push({ id: 'nivel-aceite', texto: 'Revisar nivel de aceite este mes' })
  for (const t of TAREAS) {
    if (t.recurrente || estadoDe(t, datos) === 'Completado') continue
    const f = datos.tareas[t.id]?.fecha
    if (estadoDe(t, datos) === 'Agendado' && f && diasEntre(hoy, f) <= 7)
      lista.push({ id: t.id, texto: `${diasEntre(hoy, f) < 0 ? 'Cita atrasada' : 'Agendado'} ${f.split('-').reverse().join('/')}: ${t.titulo}` })
    else if (t.prioridad === 'alta') lista.push({ id: t.id, texto: t.titulo })
  }
  return lista
}

export default function App() {
  const [datos, setDatos, errorGuardado] = useStore()
  const [tab, setTab] = useState(TABS[0])
  const [seleccion, setSeleccion] = useState(null)
  const [vista, setVista] = useState({ id: 'general' })
  const [filtros, setFiltros] = useState({ categoria: '', prioridad: '' })
  const archivo = useRef(null)

  const irAVista = (id) => setVista({ id })
  const seleccionar = (id, limpiarFiltros = true) => {
    setSeleccion(id)
    if (!id) return
    setTab(TABS[0])
    if (limpiarFiltros && !filtrar(datos, filtros).some((t) => t.id === id)) setFiltros({ categoria: '', prioridad: '' })
    irAVista(TAREAS.find((t) => t.id === id).vista)
  }

  const exportar = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: `mi-nave-respaldo-${isoLocal()}.json` })
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const importar = async (e) => {
    const f = e.target.files[0]
    e.target.value = ''
    if (!f) return
    try {
      const nuevo = normalizar(JSON.parse(await f.text()))
      if (window.confirm('Esto reemplaza los datos actuales por los del respaldo. ¿Continuar?')) setDatos(nuevo)
    } catch (err) {
      window.alert('No se pudo importar: ' + err.message)
    }
  }

  const avisos = alertas(datos)
  const pines = filtrar(datos, filtros).map((t) => ({ tarea: t, color: colorDe(t, datos), numero: TAREAS.indexOf(t) + 1 }))

  return (
    <div className="flex h-full flex-col">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-borde bg-panel px-3 py-2">
        <div className="mr-auto">
          <h1 className="m-0 text-base font-bold"><span className="text-honda">Mi Nave</span> · Honda CR-V 1999</h1>
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <span className="font-mono">{VEHICULO.patente}</span><BotonCopiar texto="SR8731-1" etiqueta="patente" />
            <span className="hidden font-mono sm:inline">VIN {VEHICULO.vin}</span><span className="sm:hidden">VIN</span><BotonCopiar texto={VEHICULO.vin} etiqueta="VIN" />
          </div>
        </div>
        <Kilometraje valor={datos.km} onCambio={(km) => setDatos((s) => ({ ...s, km }))} />
        <div className="flex gap-1.5">
          <button className="boton" onClick={exportar} title="Exportar respaldo JSON"><Download size={14} /> <span className="hidden sm:inline">Exportar</span></button>
          <button className="boton" onClick={() => archivo.current.click()} title="Importar respaldo JSON"><Upload size={14} /> <span className="hidden sm:inline">Importar</span></button>
          <input ref={archivo} type="file" accept=".json,application/json" className="hidden" onChange={importar} />
        </div>
      </header>

      {errorGuardado && <p className="m-0 bg-red-900 px-3 py-1 text-xs">Este navegador no está guardando los cambios. Exporta un respaldo antes de cerrar.</p>}
      {avisos.length > 0 && (
        <div role="status" className="flex items-center gap-2 overflow-x-auto border-b border-honda/40 bg-honda/15 px-3 py-1.5">
          <AlertTriangle size={16} className="shrink-0 text-red-300" />
          {avisos.map((a) => <button key={a.id} className="boton shrink-0 !border-honda/60" onClick={() => seleccionar(a.id)}>{a.texto}</button>)}
        </div>
      )}

      <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <section aria-label="Modelo 3D" className="h-[42%] shrink-0 lg:h-auto lg:w-[65%]">
          <Car3D pines={pines} seleccion={seleccion} onSelect={seleccionar} vista={vista} onVista={irAVista} />
        </section>
        <aside className="flex min-h-0 flex-1 flex-col border-t border-borde lg:border-t-0 lg:border-l">
          <nav className="flex border-b border-borde">
            {TABS.map((t) => (
              <button key={t} onClick={() => setTab(t)} aria-current={tab === t}
                className={`flex-1 cursor-pointer border-b-2 py-2.5 text-sm ${tab === t ? 'border-honda font-semibold' : 'border-transparent text-slate-400'}`}>{t}</button>
            ))}
          </nav>
          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            {tab === 'Pendientes' && <Tareas datos={datos} setDatos={setDatos} seleccion={seleccion} onSelect={(id) => seleccionar(id, false)} filtros={filtros} setFiltros={setFiltros} />}
            {tab === 'Recordatorios' && (
              <div className="space-y-3">
                <h2 className="m-0 text-sm font-semibold">Nivel de aceite (mensual)</h2>
                <Nivel datos={datos} setDatos={setDatos} />
                <h2 className="m-0 text-sm font-semibold">Cambio de aceite</h2>
                <Cambio datos={datos} setDatos={setDatos} />
              </div>
            )}
            {tab === 'Ficha' && <Ficha />}
          </div>
        </aside>
      </main>
    </div>
  )
}
