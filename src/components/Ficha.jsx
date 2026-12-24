import { useState } from 'react'
import { AlertTriangle, Check, Copy } from 'lucide-react'
import { FICHA } from '../data.js'

async function copiar(texto) {
  try { await navigator.clipboard.writeText(texto); return true } catch { /* sigue con el método antiguo */ }
  const a = document.createElement('textarea')
  a.value = texto
  document.body.appendChild(a)
  a.select()
  const ok = document.execCommand('copy')
  a.remove()
  return ok
}

export function BotonCopiar({ texto, etiqueta }) {
  const [ok, setOk] = useState(false)
  return (
    <button className="boton !px-2" aria-label={`Copiar ${etiqueta}`} title={`Copiar ${etiqueta}`}
      onClick={async () => { if (await copiar(texto)) { setOk(true); setTimeout(() => setOk(false), 1500) } }}>
      {ok ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
    </button>
  )
}

export default function Ficha() {
  return (
    <div className="space-y-4">
      <div className="flex gap-2 rounded-xl border border-amber-500/50 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-200">
        <AlertTriangle size={18} className="shrink-0" />
        <p><b>Valida el VIN en la placa del vano motor antes de cotizar.</b> Tal como está escrito no cuadra el dígito verificador (posición 9), tanto si termina en 224093 como en 224095. Además, la letra «W» (posición 10) corresponde a año modelo 1998, no 1999.</p>
      </div>
      {FICHA.map((s) => (
        <section key={s.titulo} className="rounded-xl border border-borde bg-panel p-3">
          <h3 className="mb-2 text-sm font-semibold text-red-300">{s.titulo}</h3>
          <dl className="divide-y divide-borde">
            {s.filas.map(([k, v, cp]) => (
              <div key={k} className="flex items-center gap-2 py-1.5">
                <div className="min-w-0 flex-1">
                  <dt className="text-xs text-slate-400">{k}</dt>
                  <dd className="m-0 text-sm break-words">{v}</dd>
                </div>
                {cp && <BotonCopiar texto={cp} etiqueta={k} />}
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  )
}
