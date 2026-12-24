// Modelo del CR-V RD1. Coordenadas en metros: x(+ adelante), y(arriba), z(+ lado derecho).
import { createContext, useContext, useMemo } from 'react'
import { Line, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

const PINTURA = '#8f1d2d'
const PLASTICO = '#23262b'
const VIDRIO = '#31495e'
const CROMO = '#cfd6df'
const PARAGOLPES = '#3c4046'
const TRAZO = '#f2a0aa'
const RAYOS = createContext(false)

/* ---------- materiales ---------- */
function Mat({ color, tipo = 'plastico', fantasma = true }) {
  const rayos = useContext(RAYOS) && fantasma
  const props = {
    pintura: { metalness: 0.35, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.18 },
    vidrio: { metalness: 0.6, roughness: 0.06, clearcoat: 1 },
    metal: { metalness: 0.85, roughness: 0.28 },
    plastico: { metalness: 0.1, roughness: 0.75 },
    luz: { metalness: 0.2, roughness: 0.12, clearcoat: 1, emissive: color, emissiveIntensity: 0.22 },
  }[tipo]
  return <meshPhysicalMaterial color={color} {...props} side={THREE.DoubleSide}
    transparent={rayos} opacity={rayos ? 0.12 : 1} depthWrite={!rayos} />
}
const Malla = ({ geo, color, tipo, fantasma, ...p }) => <mesh geometry={geo} {...p}><Mat color={color} tipo={tipo} fantasma={fantasma} /></mesh>
const Redondo = ({ tam, r = 0.03, pos, rot, color, tipo, fantasma }) => (
  <RoundedBox args={tam} radius={Math.min(r, Math.min(...tam) / 2.01)} smoothness={3} position={pos} rotation={rot}>
    <Mat color={color} tipo={tipo} fantasma={fantasma} />
  </RoundedBox>
)

/* ---------- geometría ---------- */
/** Interpola linealmente una tabla [[x, valor], …] ordenada por x. */
const tabla = (puntos) => (x) => {
  if (x <= puntos[0][0]) return puntos[0][1]
  for (let i = 1; i < puntos.length; i++) {
    const [x1, v1] = puntos[i], [x0, v0] = puntos[i - 1]
    if (x <= x1) return v0 + ((v1 - v0) * (x - x0)) / (x1 - x0)
  }
  return puntos.at(-1)[1]
}

/** Une secciones transversales [z, y] a lo largo de x en una superficie suave, con tapas. */
function loft(xs, seccion) {
  const anillos = xs.map((x) => {
    const media = seccion(x) // lado derecho, de abajo-centro a arriba-centro
    const otra = media.slice(1, -1).reverse().map(([z, y]) => [-z, y])
    return [...media, ...otra].map(([z, y]) => [x, y, z])
  })
  const n = anillos[0].length
  const indices = []
  for (let i = 0; i < xs.length - 1; i++)
    for (let j = 0; j < n; j++) {
      const a = i * n + j, b = i * n + ((j + 1) % n)
      indices.push(a, a + n, b, b, a + n, b + n)
    }
  const lados = new THREE.BufferGeometry()
  lados.setAttribute('position', new THREE.Float32BufferAttribute(anillos.flat(2), 3))
  lados.setIndex(indices)
  lados.computeVertexNormals()
  const tapas = [anillos[0], anillos.at(-1)].map((anillo) => {
    const centro = anillo.reduce((c, p) => c.map((v, k) => v + p[k] / n), [0, 0, 0])
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(anillo.flatMap((p, j) => [...centro, ...p, ...anillo[(j + 1) % n]]), 3))
    g.computeVertexNormals()
    return g
  })
  return [lados, ...tapas]
}

const rango = (desde, hasta, paso) => {
  const n = Math.ceil((hasta - desde) / paso)
  return Array.from({ length: n + 1 }, (_, i) => desde + ((hasta - desde) * i) / n)
}
const arco = (cz, cy, r, a0, a1, pasos = 6) => rango(0, 1, 1 / pasos).map((t) => {
  const a = a0 + (a1 - a0) * t
  return [cz + r * Math.cos(a), cy + r * Math.sin(a)]
})

/** Sección con esquinas redondeadas y techo/capó apenas abombado. */
function seccionRedonda({ abajo, arriba, anchoAbajo, anchoArriba = anchoAbajo, rAbajo = 0.07, rArriba = 0.1, comba = 0.025 }) {
  const alto = Math.max(arriba - abajo, 0.02)
  const ra = Math.min(rAbajo, alto * 0.45), rb = Math.min(rArriba, alto * 0.45)
  return [
    [0, abajo],
    ...arco(anchoAbajo - ra, abajo + ra, ra, -Math.PI / 2, 0),
    ...arco(anchoArriba - rb, arriba - rb, rb, 0, Math.PI / 2),
    ...[0.66, 0.33, 0].map((f) => [(anchoArriba - rb) * f, arriba + comba * (1 - f * f)]),
  ]
}

const EJES = [-1.31, 1.32]
const RADIO_ARCO = 0.43
const techoY = tabla([[-2.13, 1.14], [-2.04, 1.6], [-1.96, 1.68], [-1.75, 1.715], [-0.9, 1.74], [-0.1, 1.74], [0.22, 1.715], [0.42, 1.665], [0.56, 1.58], [1.06, 1.1]])
const cinturaY = tabla([[-2.17, 1.08], [-2.11, 1.12], [-1.9, 1.13], [0.95, 1.13], [1.2, 1.095], [1.6, 1.04], [1.95, 0.98], [2.12, 0.945], [2.2, 0.9]])
const anchoBajo = tabla([[-2.17, 0.79], [-2.11, 0.855], [-1.85, 0.87], [1.55, 0.875], [1.9, 0.85], [2.1, 0.79], [2.2, 0.69]])
const anchoCabina = (y) => 0.862 - ((y - 1.11) / 0.63) * 0.115
const pisoY = (x) => EJES.reduce((y, cx) => {
  const d = x - cx
  return Math.abs(d) < RADIO_ARCO ? Math.max(y, 0.34 + Math.sqrt(RADIO_ARCO ** 2 - d * d)) : y
}, 0.42)

/** Polígono de esquinas redondeadas sobre el costado. z(y) da el ancho a esa altura. */
function placa(puntos, z, radio = 0.05) {
  const s = new THREE.Shape()
  const v = puntos.map((p) => new THREE.Vector2(...p))
  v.forEach((p, i) => {
    const antes = v.at(i - 1), despues = v[(i + 1) % v.length]
    const de = p.clone().addScaledVector(antes.clone().sub(p).normalize(), radio)
    const a = p.clone().addScaledVector(despues.clone().sub(p).normalize(), radio)
    if (i === 0) s.moveTo(de.x, de.y)
    else s.lineTo(de.x, de.y)
    s.quadraticCurveTo(p.x, p.y, a.x, a.y)
  })
  const g = new THREE.ShapeGeometry(s, 5)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) pos.setZ(i, z(pos.getY(i)))
  g.computeVertexNormals()
  const borde = s.getPoints(5).map((p) => [p.x, p.y, z(p.y)])
  return { g, borde: [...borde, borde[0]] }
}

/** Superficie paramétrica (u, v ∈ 0..1) con esquinas suavizadas: parabrisas, luneta, sunroof. */
function parche(f, n = 14) {
  const g = new THREE.PlaneGeometry(1, 1, n, n)
  const pos = g.attributes.position
  const redondear = (u, v) => {
    const a = u * 2 - 1, b = v * 2 - 1, k = 0.09
    return [(a * Math.sqrt(1 - k * b ** 4) + 1) / 2, (b * Math.sqrt(1 - k * a ** 4) + 1) / 2]
  }
  for (let i = 0; i < pos.count; i++) pos.setXYZ(i, ...f(...redondear(pos.getX(i) + 0.5, pos.getY(i) + 0.5)))
  g.computeVertexNormals()
  const lado = (h) => rango(0, 1, 1 / n).map((t) => f(...redondear(...h(t))))
  return { g, borde: [...lado((t) => [t, 0]), ...lado((t) => [1, t]), ...lado((t) => [1 - t, 1]), ...lado((t) => [0, 1 - t])] }
}
const mezcla = (a, b, t) => a + (b - a) * t

function Trazo({ puntos, color = TRAZO, ancho = 1, opacidad = 0.55 }) {
  return <Line points={puntos} color={color} lineWidth={ancho} transparent opacity={opacidad} />
}

/* ---------- piezas ---------- */
function Rueda({ pos, rot }) {
  const caucho = useMemo(() => new THREE.LatheGeometry(
    [[0.215, -0.11], [0.3, -0.125], [0.338, -0.105], [0.352, -0.06], [0.352, 0.06], [0.338, 0.105], [0.3, 0.125], [0.215, 0.11]].map(([r, y]) => new THREE.Vector2(r, y)), 40), [])
  return (
    <group position={pos} rotation={rot}>
      <group rotation={[Math.PI / 2, 0, 0]}>
        <Malla geo={caucho} color="#111316" fantasma={false} />
        <mesh><cylinderGeometry args={[0.215, 0.215, 0.14, 32]} /><Mat color="#2b3038" tipo="metal" fantasma={false} /></mesh>
      </group>
      {/* llanta de aleación: aro, cinco rayos dobles y centro */}
      <mesh position={[0, 0, 0.1]}><torusGeometry args={[0.212, 0.016, 10, 40]} /><Mat color={CROMO} tipo="metal" fantasma={false} /></mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i} rotation={[0, 0, (i * Math.PI * 2) / 5]}>
          {[-1, 1].map((l) => <Redondo key={l} tam={[0.028, 0.17, 0.022]} r={0.01} pos={[l * 0.028, 0.12, 0.096]} rot={[0, 0, -l * 0.07]} color={CROMO} tipo="metal" fantasma={false} />)}
        </group>
      ))}
      <mesh position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.065, 0.072, 0.04, 24]} /><Mat color={CROMO} tipo="metal" fantasma={false} /></mesh>
    </group>
  )
}

function Carroceria() {
  const { bajo, cabina, paragolpesDel, paragolpesTras } = useMemo(() => ({
    bajo: loft(rango(-2.17, 2.2, 0.025), (x) => seccionRedonda({ abajo: pisoY(x), arriba: cinturaY(x), anchoAbajo: anchoBajo(x), rArriba: 0.09 })),
    cabina: loft([...new Set([...rango(-2.13, 1.06, 0.04), -2.04, -1.96, 0.42, 0.56])].sort((a, b) => a - b), (x) => {
      const arriba = techoY(x)
      return seccionRedonda({ abajo: 1.09, arriba, anchoAbajo: anchoCabina(1.09), anchoArriba: anchoCabina(Math.max(arriba - 0.1, 1.09)), rAbajo: 0.02, rArriba: 0.11, comba: 0.022 })
    }),
    paragolpesDel: loft(rango(1.8, 2.29, 0.035), (x) => seccionRedonda({
      abajo: 0.37, arriba: tabla([[1.8, 0.66], [2.22, 0.67], [2.29, 0.6]])(x), anchoAbajo: tabla([[1.8, 0.895], [2.05, 0.89], [2.2, 0.845], [2.29, 0.73]])(x), rAbajo: 0.09, rArriba: 0.08, comba: 0.008 })),
    paragolpesTras: loft(rango(-2.27, -1.76, 0.035), (x) => seccionRedonda({
      abajo: 0.38, arriba: 0.67, anchoAbajo: tabla([[-2.27, 0.66], [-2.17, 0.83], [-2.0, 0.89], [-1.76, 0.895]])(x), rAbajo: 0.09, rArriba: 0.08, comba: 0.008 })),
  }), [])
  return (
    <group>
      {[...bajo, ...cabina].map((g, i) => <Malla key={i} geo={g} color={PINTURA} tipo="pintura" />)}
      {[...paragolpesDel, ...paragolpesTras].map((g, i) => <Malla key={i} geo={g} color={PARAGOLPES} />)}
    </group>
  )
}

function Costado({ l }) {
  const piezas = useMemo(() => {
    const cab = (extra) => (y) => l * (anchoCabina(y) + extra)
    const vidrios = [
      [[0.93, 1.17], [0.49, 1.6], [0.01, 1.62], [0.01, 1.17]],
      [[-0.1, 1.17], [-0.1, 1.62], [-0.9, 1.62], [-0.93, 1.17]],
      [[-1.06, 1.17], [-1.05, 1.62], [-1.82, 1.6], [-1.9, 1.19]],
    ]
    const agrandar = (p) => {
      const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cy = p.reduce((s, q) => s + q[1], 0) / p.length
      return p.map(([x, y]) => [x + Math.sign(x - cx) * 0.028, y + Math.sign(y - cy) * 0.028])
    }
    const lampara = (y0, y1) => placa([[-2.11 + (y0 - 1.14) * 0.19, y0], [-2.11 + (y1 - 1.14) * 0.19, y1], [-1.975 + (y1 - 1.14) * 0.12, y1], [-1.975 + (y0 - 1.14) * 0.12, y0]], cab(0.014), 0.015)
    return {
      marcos: vidrios.map((p) => placa(agrandar(p), cab(0.004), 0.085)),
      vidrios: vidrios.map((p) => placa(p, cab(0.009), 0.07)),
      luces: [['#f4f1ea', lampara(1.14, 1.23)], ['#d7152a', lampara(1.23, 1.45)], ['#ff7a1a', lampara(1.45, 1.66)]],
    }
  }, [l])
  const z = l * 0.882
  const paso = (cx) => (
    <group key={cx} position={[cx, 0.34, l * 0.868]}>
      <mesh><torusGeometry args={[RADIO_ARCO + 0.015, 0.042, 10, 40, Math.PI]} /><Mat color={PLASTICO} /></mesh>
    </group>
  )
  return (
    <group>
      {piezas.marcos.map((m, i) => <Malla key={i} geo={m.g} color={PLASTICO} />)}
      {piezas.vidrios.map((v, i) => <group key={i}><Malla geo={v.g} color={VIDRIO} tipo="vidrio" /><Trazo puntos={v.borde} color="#8fb4d8" /></group>)}
      {/* división del vidrio trasero */}
      <Trazo puntos={[[-0.73, 1.175, l * (anchoCabina(1.175) + 0.012)], [-0.73, 1.615, l * (anchoCabina(1.615) + 0.012)]]} color={PLASTICO} ancho={4} opacidad={1} />
      {piezas.luces.map(([c, p]) => <Malla key={c} geo={p.g} color={c} tipo="luz" />)}
      {/* cortes de puertas y línea de hombro */}
      {[
        [[1.0, 1.12], [0.93, 0.95], [0.9, 0.6], [0.86, 0.47]],
        [[-0.05, 1.13], [-0.05, 0.47]],
        [[-0.99, 1.13], [-0.99, 0.82], [-0.89, 0.66], [-0.86, 0.47]],
        [[0.86, 0.47], [-0.86, 0.47]],
      ].map((p, i) => <Trazo key={i} puntos={p.map(([x, y]) => [x, y, z])} color="#2a070c" ancho={1.4} opacidad={0.9} />)}
      <Trazo puntos={rango(-2.0, 2.05, 0.1).map((x) => [x, cinturaY(x) - 0.075, l * (anchoBajo(x) + 0.004)])} />
      {/* molduras, estribo y pasos de rueda */}
      <Redondo tam={[0.93, 0.085, 0.035]} pos={[0.4, 0.69, l * 0.882]} color={PLASTICO} />
      <Redondo tam={[0.82, 0.085, 0.035]} pos={[-0.52, 0.7, l * 0.882]} color={PLASTICO} />
      <Redondo tam={[1.77, 0.15, 0.09]} pos={[0.005, 0.415, l * 0.855]} color={PLASTICO} />
      {EJES.map(paso)}
      {[-1.74, 0.89].map((x) => <Redondo key={x} tam={[0.035, 0.27, 0.19]} r={0.012} pos={[x, 0.28, l * 0.82]} color={PLASTICO} />)}
      {/* manillas y espejo */}
      {[0.17, -0.8].map((x) => <Redondo key={x} tam={[0.17, 0.052, 0.028]} r={0.014} pos={[x, 0.99, l * 0.884]} color="#a3293b" tipo="pintura" />)}
      <Redondo tam={[0.07, 0.05, 0.14]} pos={[0.89, 1.17, l * 0.91]} color={PLASTICO} />
      <Redondo tam={[0.13, 0.17, 0.21]} r={0.055} pos={[0.88, 1.23, l * 1.01]} rot={[0, l * 0.18, 0]} color={PINTURA} tipo="pintura" />
      <Redondo tam={[0.015, 0.125, 0.165]} r={0.007} pos={[0.812, 1.23, l * 1.0]} rot={[0, l * 0.18, 0]} color={VIDRIO} tipo="vidrio" />
    </group>
  )
}

function TechoYVidrios() {
  const p = useMemo(() => {
    const semi = (x) => anchoCabina(techoY(x) - 0.1) - 0.11
    const sobre = (x, z, extra) => [x, techoY(x) + 0.022 * Math.max(0, 1 - (z / semi(x)) ** 2) + extra, z]
    const parabrisas = parche((u, v) => {
      const x = mezcla(1.01, 0.5, v)
      return sobre(x, mezcla(-1, 1, u) * mezcla(0.76, 0.66, v), 0.012)
    })
    const luneta = parche((u, v) => {
      const y = mezcla(1.19, 1.6, v), z = mezcla(-1, 1, u) * mezcla(0.6, 0.55, v)
      return [-2.13 + (y - 1.14) * 0.196 - 0.014 - 0.012 * (1 - (z / 0.66) ** 2), y, z]
    })
    const sunroof = parche((u, v) => {
      const x = mezcla(-0.52, 0.14, u)
      return sobre(x, mezcla(-0.43, 0.43, v), 0.009)
    })
    const riel = (l) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(
      [[0.36, 1.68], [0.18, 1.79], [-0.5, 1.83], [-1.4, 1.815], [-1.74, 1.72]].map(([x, y]) => new THREE.Vector3(x, y, l * 0.62))), 48, 0.028, 10)
    return { parabrisas, luneta, sunroof, rieles: [riel(-1), riel(1)] }
  }, [])
  return (
    <group>
      {[p.parabrisas, p.luneta, p.sunroof].map((v, i) => (
        <group key={i}><Malla geo={v.g} color={VIDRIO} tipo="vidrio" /><Trazo puntos={v.borde} color={i === 2 ? '#b9d9f7' : '#8fb4d8'} /></group>
      ))}
      {p.rieles.map((g, i) => <Malla key={i} geo={g} color={PLASTICO} />)}
      {[-1, 1].flatMap((l) => [-0.55].map((x) => <Redondo key={l} tam={[0.11, 0.08, 0.05]} pos={[x, 1.775, l * 0.62]} color={PLASTICO} />))}
      {/* limpiaparabrisas */}
      {[[-0.04, 0.45], [-0.58, -0.08]].map(([z0, z1]) => {
        const p = (y, z) => [1.11 - (y - 1.1) * 1.04, y, z]
        return <Trazo key={z0} puntos={[p(1.135, z0), p(1.2, mezcla(z0, z1, 0.5)), p(1.3, z1)]} color="#05070a" ancho={5} opacidad={1} />
      })}
      <Trazo puntos={[[-2.14, 1.19, 0.02], [-2.12, 1.3, -0.3]]} color="#05070a" ancho={3} opacidad={1} />
      {/* antena */}
      <Trazo puntos={[[0.98, 1.14, -0.82], [0.72, 1.62, -0.93]]} color={CROMO} ancho={1.5} opacidad={1} />
    </group>
  )
}

// Superficie de la nariz: cuánto avanza el frente (x) según la distancia al centro (z).
const narizX = tabla([[0, 2.232], [0.45, 2.226], [0.62, 2.212], [0.69, 2.202], [0.79, 2.11], [0.83, 2.0]])
const enNariz = (z, y, extra = 0) => [narizX(Math.abs(z)) + extra, y, z]

/** Patente chilena antigua, dibujada en un canvas y usada como textura. */
function Patente({ pos }) {
  const textura = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 640
    c.height = 200
    const g = c.getContext('2d')
    g.fillStyle = '#f1f0ea'
    g.fillRect(0, 0, 640, 200)
    g.strokeStyle = '#2a2a2a'
    g.lineWidth = 7
    g.strokeRect(9, 9, 622, 182)
    g.fillStyle = '#141414'
    g.textAlign = 'center'
    g.textBaseline = 'alphabetic'
    g.font = '900 112px "Arial Narrow", Arial, sans-serif'
    g.fillText('SR·87·31', 320, 130, 580)
    g.font = '700 34px Arial, sans-serif'
    g.fillText('C · H · I · L · E', 320, 176)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }, [])
  const rayos = useContext(RAYOS)
  return (
    <group position={pos} rotation={[0, Math.PI / 2, 0]}>
      <mesh><planeGeometry args={[0.43, 0.134]} /><meshBasicMaterial map={textura} toneMapped={false} transparent={rayos} opacity={rayos ? 0.25 : 1} /></mesh>
    </group>
  )
}

function Foco({ l }) {
  const { lente, borde } = useMemo(() => {
    const p = parche((u, v) => {
      const z = mezcla(mezcla(0.385, 0.335, v), 0.765, u)
      const y = mezcla(mezcla(0.705, 0.69, u), mezcla(0.868, 0.9, u), v)
      return enNariz(l * z, y, 0.014 + 0.012 * Math.sin(Math.PI * v))
    }, 18)
    return { lente: p.g, borde: p.borde }
  }, [l])
  const optica = (z, radio) => (
    <group position={enNariz(l * z, 0.793, 0.03)} rotation={[0, Math.PI / 2, 0]}>
      <mesh><torusGeometry args={[radio, 0.008, 10, 32]} /><Mat color="#8f9aa6" tipo="metal" /></mesh>
      <mesh scale={[1, 1, 0.35]}><sphereGeometry args={[radio * 0.8, 20, 14]} /><Mat color="#eef4f8" tipo="luz" /></mesh>
    </group>
  )
  return (
    <group>
      <Malla geo={lente} color="#b9c4cc" tipo="vidrio" />
      <Trazo puntos={borde} color="#e8eef3" ancho={1.6} opacidad={0.9} />
      {optica(0.49, 0.062)}
      {optica(0.63, 0.043)}
      <Redondo tam={[0.02, 0.12, 0.035]} r={0.008} pos={enNariz(l * 0.715, 0.795, 0.02)} rot={[0, l * 0.75, 0]} color="#e9a23b" tipo="luz" />
    </group>
  )
}

function Frente() {
  const { fondo, marco } = useMemo(() => {
    const fondo = parche((u, v) => {
      const ancho = mezcla(0.27, 0.315, v)
      return enNariz(mezcla(-ancho, ancho, u), mezcla(0.705, 0.88, v), 0.008)
    }).g
    // marco cromado en U: baja por los costados y cierra por abajo
    const u = [[-0.325, 0.882], [-0.292, 0.79], [-0.27, 0.725], [-0.225, 0.7], [-0.1, 0.696], [0.1, 0.696], [0.225, 0.7], [0.27, 0.725], [0.292, 0.79], [0.325, 0.882]]
    const curva = new THREE.CatmullRomCurve3(u.map(([z, y]) => new THREE.Vector3(...enNariz(z, y, 0.028))), false, 'centripetal')
    return { fondo, marco: new THREE.TubeGeometry(curva, 90, 0.017, 10) }
  }, [])
  const oscuro = '#0b0d10'
  return (
    <group>
      <Foco l={-1} />
      <Foco l={1} />
      {/* parrilla: fondo, listones, marco e insignia lisa */}
      <Malla geo={fondo} color={oscuro} />
      {[0.745, 0.795, 0.845].map((y) => <Redondo key={y} tam={[0.03, 0.026, y < 0.77 ? 0.53 : 0.57]} r={0.011} pos={[2.245, y, 0]} color="#30343a" />)}
      <Malla geo={marco} color={CROMO} tipo="metal" />
      <mesh position={[2.268, 0.795, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.85, 1, 1.15]}><cylinderGeometry args={[0.052, 0.052, 0.018, 28]} /><Mat color={CROMO} tipo="metal" /></mesh>

      {/* parachoques: repisa superior, toma central y dos ranuras por lado */}
      <Redondo tam={[0.075, 0.045, 1.3]} r={0.018} pos={[2.262, 0.648, 0]} color={PARAGOLPES} />
      <Redondo tam={[0.022, 0.085, 0.64]} r={0.01} pos={[2.29, 0.455, 0]} color={oscuro} />
      <Redondo tam={[0.02, 0.014, 0.62]} r={0.006} pos={[2.303, 0.455, 0]} color="#2a2e34" />
      {[-1, 1].flatMap((l) => [0.43, 0.565].map((z) => (
        <Redondo key={`${l}${z}`} tam={[0.03, 0.12, 0.085]} r={0.012} pos={[2.283 - (z > 0.5 ? 0.008 : 0), 0.475, l * z]} color={oscuro} />
      )))}
      <Patente pos={[2.309, 0.562, 0.055]} />

      {/* capó y surtidores */}
      {[-1, 1].map((l) => <Trazo key={l} puntos={rango(1.08, 2.14, 0.1).map((x) => [x, cinturaY(x) + 0.024, l * mezcla(0.66, 0.5, (x - 1.08) / 1.06)])} opacidad={0.45} />)}
      {[-0.27, 0.27].map((z) => <Redondo key={z} tam={[0.05, 0.022, 0.04]} r={0.01} pos={[1.22, cinturaY(1.22) + 0.026, z]} color={PLASTICO} />)}
    </group>
  )
}

function Cola() {
  // Focos altos en las esquinas del portón: blanco abajo, rojo al medio y ámbar arriba.
  const luces = useMemo(() => [-1, 1].flatMap((l) => [['#f4f1ea', 1.14, 1.23], ['#d7152a', 1.23, 1.45], ['#ff7a1a', 1.45, 1.65]].map(([color, y0, y1]) => ({
    color, clave: `${l}${color}`,
    ...parche((u, v) => {
      const y = mezcla(y0, y1, v)
      return [-2.13 + (y - 1.14) * 0.196 - 0.016, y, l * mezcla(0.645, anchoCabina(y) - 0.045, u)]
    }, 4),
  }))), [])
  return (
    <group>
      {luces.map((f) => <Malla key={f.clave} geo={f.g} color={f.color} tipo="luz" />)}
      {/* alerón con tercera luz de freno */}
      <Redondo tam={[0.24, 0.075, 1.4]} r={0.035} pos={[-2.04, 1.685, 0]} rot={[0, 0, 0.1]} color={PINTURA} tipo="pintura" />
      <Redondo tam={[0.09, 0.022, 1.08]} r={0.01} pos={[-2.09, 1.72, 0]} rot={[0, 0, 0.1]} color="#e8ebef" tipo="luz" />
      <Redondo tam={[0.04, 0.05, 0.3]} pos={[-2.17, 1.02, -0.34]} color="#7a1826" tipo="pintura" />
      <Redondo tam={[0.02, 0.05, 0.26]} pos={[-2.178, 0.83, -0.4]} color={CROMO} tipo="metal" />
      {[[-2.182, 1.12], [-2.182, 0.7]].map(([x, y]) => <Trazo key={y} puntos={[[x, y, -0.62], [x, y, 0.62]]} color="#2a070c" ancho={1.4} />)}
      <Rueda pos={[-2.32, 0.93, 0.13]} rot={[0, -Math.PI / 2, 0]} />
      <mesh position={[-2.15, 0.34, 0.45]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.045, 0.045, 0.24, 20]} /><Mat color="#8a919c" tipo="metal" fantasma={false} /></mesh>
    </group>
  )
}

function Mecanica() {
  const barra = (pos, rot, r, largo, color, tipo = 'metal') => (
    <mesh position={pos} rotation={rot}><cylinderGeometry args={[r, r, largo, 20]} /><Mat color={color} tipo={tipo} fantasma={false} /></mesh>
  )
  const X = [0, 0, Math.PI / 2], Z = [Math.PI / 2, 0, 0]
  return (
    <group>
      <Redondo tam={[0.5, 0.4, 0.62]} r={0.07} pos={[1.55, 0.65, 0.08]} color="#7b8493" tipo="metal" fantasma={false} />
      <Redondo tam={[0.38, 0.3, 0.34]} r={0.09} pos={[1.32, 0.48, -0.4]} color="#5b6372" tipo="metal" fantasma={false} />
      {barra([0.02, 0.35, 0], X, 0.048, 2.36, '#cbd2dc')}
      {[1.2, -1.16].map((x) => <group key={x}>{barra([x, 0.35, 0], X, 0.082, 0.09, '#eab308', 'plastico')}</group>)}
      <Redondo tam={[0.28, 0.23, 0.32]} r={0.09} pos={[-1.31, 0.35, 0]} color="#7b8493" tipo="metal" fantasma={false} />
      {EJES.map((x) => <group key={x}>{barra([x, 0.34, 0], Z, 0.028, 1.45, '#4b515c')}</group>)}
      {EJES.flatMap((x) => [-1, 1].map((l) => (
        <group key={`${x}${l}`} position={[x, 0.6, 0.62 * l]}>
          {barra([0, 0, 0], [0, 0, 0], 0.045, 0.46, '#f59e0b')}
          {[-0.13, -0.045, 0.04, 0.125].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation={Z}><torusGeometry args={[0.08, 0.014, 8, 20]} /><Mat color={CROMO} tipo="metal" fantasma={false} /></mesh>
          ))}
        </group>
      )))}
      {[-0.36, 0.36].map((z) => <Redondo key={z} tam={[3.4, 0.065, 0.085]} pos={[0, 0.41, z]} color="#2f3540" fantasma={false} />)}
      {barra([-0.55, 0.31, 0.45], X, 0.035, 3.0, '#6b7280')}
      <Redondo tam={[0.45, 0.13, 0.24]} r={0.06} pos={[-1.85, 0.34, 0.45]} color="#6b7280" tipo="metal" fantasma={false} />
    </group>
  )
}

export default function Auto({ rayos }) {
  return (
    <RAYOS.Provider value={rayos}>
      <Carroceria />
      <Costado l={-1} />
      <Costado l={1} />
      <TechoYVidrios />
      <Frente />
      <Cola />
      {EJES.flatMap((x) => [-1, 1].map((l) => <Rueda key={`${x}${l}`} pos={[x, 0.35, 0.8 * l]} rot={[0, l === 1 ? 0 : Math.PI, 0]} />))}
      <Mecanica />
    </RAYOS.Provider>
  )
}
