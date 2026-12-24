import test from 'node:test'
import assert from 'node:assert/strict'
import { ACEITE_INICIAL as a, estadoCambioAceite, nivelPendiente, normalizar, sumarMeses, estadoInicial } from '../src/logic.js'

test('revisión mensual se reinicia al cambiar de mes', () => {
  assert.equal(nivelPendiente(null, '2026-12-24'), true)
  assert.equal(nivelPendiente('2026-12-24', '2026-12-31'), false)
  assert.equal(nivelPendiente('2026-12-24', '2027-01-01'), true)
})
test('cambio de aceite: por fecha o km, lo que ocurra primero', () => {
  assert.equal(estadoCambioAceite(a, 320000, '2026-12-24').nivel, 'ok')
  assert.equal(estadoCambioAceite(a, 324500, '2026-12-24').nivel, 'pronto')
  assert.equal(estadoCambioAceite(a, 325000, '2026-12-24').nivel, 'vencido')
  assert.equal(estadoCambioAceite(a, 320000, '2027-05-02').nivel, 'pronto')
  assert.equal(estadoCambioAceite(a, 320000, '2027-06-01').nivel, 'vencido')
})
test('sumar meses respeta fin de mes', () => assert.equal(sumarMeses('2026-08-31', 6), '2027-02-28'))
test('el respaldo se valida', () => {
  assert.throws(() => normalizar({ hola: 1 }))
  const r = normalizar({ ...estadoInicial(), tareas: { abs: { estado: 'Inventado', apuntes: 'x' } } })
  assert.deepEqual(r.tareas.abs, { apuntes: 'x' })
})
