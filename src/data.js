export const VEHICULO = {
  patente: 'SR.8731-1',
  vin: 'JHLRD1850WC224093',
  kmBase: 319994,
}

export const FICHA = [
  { titulo: 'Identificación y padrón', filas: [
    ['Patente', 'SR.8731-1', 'SR8731-1'],
    ['VIN (17 dígitos)', 'JHLRD1850WC224093', 'JHLRD1850WC224093'],
    ['N° de chasis (últimos 6)', '224093'],
    ['Marca', 'HONDA'],
    ['Modelo', 'CR-V 2.0 AUT (1.ª gen., RD1, Real-Time 4WD)'],
    ['Tipo', 'Station Wagon'],
    ['Año (padrón)', '1999'],
    ['Color', 'Rojo Ruby Red Pearl (R-504P)'],
    ['Procedencia', 'Canadá (ensamblado en Japón, JHL)'],
  ]},
  { titulo: 'Motor, transmisión y capacidades', filas: [
    ['Motor', '2.0 L bencinero, 4 cil. DOHC sin VTEC (B20B3)'],
    ['N° de motor', '3043320', '3043320'],
    ['Transmisión', 'Automática de 4 velocidades'],
    ['Combustible', 'Gasolina 93 · estanque 58 L (carga habitual ~44 L)'],
    ['Odómetro parcial (Trip)', '480,6 km'],
    ['Presión neumáticos', '26 PSI en frío (las 4)'],
  ]},
  { titulo: 'Fluidos', filas: [
    ['Aceite motor', '10W-40'],
    ['Transmisión automática', 'Solo Honda ATF DW-1 (~3 L por gravedad). Nunca máquina de flushing'],
    ['Refrigerante', 'Honda Type 2 azul 50/50 (4–5 L)'],
    ['Tapa de radiador', '1.1 bar (108 kPa / 16 lbs) · OEM 19045-PAA-A01', '19045-PAA-A01'],
    ['Diferencial trasero', 'Honda DPSF (Dual Pump System Fluid)'],
  ]},
  { titulo: 'Repuestos de referencia (OEM)', filas: [
    ['Amortiguadores delanteros (2 un.)', 'KYB 341260', '341260'],
    ['OEM delantero derecho', '51605-S10-A01', '51605-S10-A01'],
    ['OEM delantero izquierdo', '51606-S10-A01', '51606-S10-A01'],
    ['Condensador A/C (R134a)', '80110-S10-003 / 80110-ST7-A21', '80110-S10-003'],
    ['Control remoto', '433 MHz · A269ZUA101 · pila CR2025', 'A269ZUA101'],
  ]},
]

export const PRIORIDADES = {
  alta: { nombre: 'Urgente / Próximo', color: '#ef4444' },
  media: { nombre: 'Media', color: '#eab308' },
  preventivo: { nombre: 'Preventivo', color: '#3b82f6' },
  confort: { nombre: 'Confort / Estética', color: '#a855f7' },
}
export const COLOR_COMPLETADO = '#22c55e'
export const ESTADOS = ['Pendiente', 'En Cotización', 'Agendado', 'Completado']
export const CATEGORIAS = ['Mecánica', 'Suspensión', 'Eléctrico', 'Estética', 'Preventivo']

// cara = hacia dónde mira el pin (se atenúa cuando queda del otro lado).
// pos = coordenadas en metros sobre el modelo: x(+ adelante), y(arriba), z(+ lado derecho / copiloto).
export const TAREAS = [
  { id: 'amort-del', titulo: 'Cambiar amortiguadores delanteros', prioridad: 'alta', categoria: 'Suspensión', zona: 'Eje delantero', pos: [1.32, 0.78, -0.93], cara: [0, 0.3, -1], vista: 'costadoIzq',
    notas: 'Ruido a "puerta vieja" en el eje delantero. Par de amortiguadores a gas Kayaba KYB 341260 (OEM 51605-S10-A01 derecho, 51606-S10-A01 izquierdo). Revisar cazoletas, topes y rótulas al instalar.' },
  { id: 'neumatico-dd', titulo: 'Revisar/cambiar neumático delantero derecho', prioridad: 'alta', categoria: 'Mecánica', zona: 'Rueda delantera derecha', pos: [1.32, 0.34, 1.02], cara: [0.3, 0, 1], vista: 'costado',
    notas: 'Es el neumático más gastado. Evaluar reemplazo o rotación y revisar presión (26 PSI en frío).' },
  { id: 'abs', titulo: 'Revisar luz ABS (intermitente)', prioridad: 'alta', categoria: 'Eléctrico', zona: 'Tablero / sensores de rueda', pos: [0.68, 1.16, -0.4], cara: [0, 1, 0], vista: 'techo',
    notas: 'Escanear el módulo ABS para identificar qué sensor de rueda falla antes de comprar repuestos.' },
  { id: 'cardan', titulo: 'Modificar / reparar cardán', prioridad: 'media', categoria: 'Mecánica', zona: 'Parte inferior central', pos: [-0.1, 0.24, 0], cara: [0, -1, 0], vista: 'chasis',
    notas: 'Desmontar y centrar/balancear en maestranza especializada. Verificar que el retén de salida de la caja de transferencia no tenga fugas.' },
  { id: 'amort-tras', titulo: 'Cambiar amortiguadores traseros', prioridad: 'media', categoria: 'Suspensión', zona: 'Eje trasero', pos: [-1.3, 0.78, -0.93], cara: [0, 0.3, -1], vista: 'costadoIzq',
    notas: 'Programar después de resolver los delanteros. Revisar también los bujes grandes del brazo trasero.' },
  { id: 'luz-frontal', titulo: 'Reparar luz frontal (intensidad desigual)', prioridad: 'media', categoria: 'Eléctrico', zona: 'Foco delantero', pos: [2.25, 0.84, 0.6], cara: [1, 0.2, 0.2], vista: 'frente',
    notas: 'Una luz alumbra menos. Revisar ampolleta, conector/masa o pulir la mica.' },
  { id: 'nivel-aceite', titulo: 'Revisar nivel de aceite (mensual)', prioridad: 'preventivo', categoria: 'Preventivo', zona: 'Capó / motor', pos: [1.6, 1.2, 0.38], cara: [0.3, 1, 0], vista: 'techo', recurrente: 'nivel',
    notas: 'Medir con la varilla en frío y en terreno plano, para confirmar que no consume aceite tras el sellado reciente.' },
  { id: 'cambio-aceite', titulo: 'Cambio de aceite de motor', prioridad: 'preventivo', categoria: 'Preventivo', zona: 'Capó / motor', pos: [1.6, 1.2, -0.38], cara: [0.3, 1, 0], vista: 'techo', recurrente: 'cambio',
    notas: 'Último cambio: 15/12/2026 con 10W-40 a los 320.000 km. En junio 2027 evaluar según los km recorridos.' },
  { id: 'vidrios', titulo: 'Reparar cierre centralizado y alzavidrios', prioridad: 'confort', categoria: 'Eléctrico', zona: 'Puertas (piloto)', pos: [0.35, 1.12, -0.95], cara: [0, 0.2, -1], vista: 'costadoIzq',
    notas: 'No bajan las ventanas de los pasajeros, solo la del piloto. Revisar botonera maestra, bloqueo de ventanas y cableado de la puerta.' },
  { id: 'control', titulo: 'Sincronizar control remoto', prioridad: 'confort', categoria: 'Eléctrico', zona: 'Cabina / puerta piloto', pos: [0.4, 0.68, -0.95], cara: [0, 0, -1], vista: 'costadoIzq',
    notas: '433 MHz, código A269ZUA101, pila CR2025. Probar la secuencia manual o acudir a cerrajería automotriz.' },
  { id: 'sunroof', titulo: 'Reparar sunroof', prioridad: 'confort', categoria: 'Mecánica', zona: 'Techo', pos: [-0.05, 1.8, 0], cara: [0, 1, 0], vista: 'techo',
    notas: 'Revisar mecanismo, rieles, motor y drenajes del techo corredizo.' },
  { id: 'pintura', titulo: 'Detalles estéticos y pintura', prioridad: 'confort', categoria: 'Estética', zona: 'Carrocería general', pos: [-1.85, 1.0, 0.95], cara: [-0.2, 0, 1], vista: 'costado',
    notas: 'Retoques con Ruby Red Pearl (R-504P) y pulido general, una vez resuelto lo mecánico.' },
  { id: 'tolorza-2026', titulo: 'Sellado de motor y cambio de aceite (Tolorza Taller)', prioridad: 'preventivo', categoria: 'Mecánica', zona: 'Motor', pos: [2.0, 1.1, 0], cara: [1, 0.5, 0], vista: 'frente',
    estadoInicial: 'Completado', fechaInicial: '2026-12-15', costoRealInicial: 430800,
    notas: 'Cambio de aceite 10W-40, empaquetadura de cárter y de tapa de válvulas, O-ring de distribuidor, abrazadera de dirección hidráulica y limpieza/purga de refrigerante. $430.800 IVA incluido.' },
]
