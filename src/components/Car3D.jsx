import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Html, Edges } from '@react-three/drei'
import * as THREE from 'three'

const ROJO = '#9b111e' // Ruby Red Pearl
const NEGRO = '#15181d'
const GRIS = '#4b515c'
const VIDRIO = '#1d2b3a'
const LINEA = '#ff8a96'

export const VISTAS = {
  general: { nombre: '3/4', pos: [4.6, 2.6, 4.6] },
  frente: { nombre: 'Frente', pos: [6.2, 1.4, 0] },
  costado: { nombre: 'Costado', pos: [0, 1.3, 6.4] },
  costadoIzq: { nombre: 'Piloto', pos: [0, 1.5, -6.4] },
  trasera: { nombre: 'Trasera', pos: [-6.2, 1.5, 0] },
  techo: { nombre: 'Techo', pos: [0.01, 7, 0.6] },
  chasis: { nombre: 'Chasis', pos: [0.3, -5.6, 2.2] },
}
const CENTRO = new THREE.Vector3(0, 0.85, 0)

function Pieza({ children, color, pos, rot, borde, rayos, metal = 0.3, ...rest }) {
  return (
    <mesh position={pos} rotation={rot} {...rest}>
      {children}
      <meshStandardMaterial color={color} metalness={metal} roughness={0.45} flatShading
        transparent={rayos} opacity={rayos ? 0.14 : 1} depthWrite={!rayos} side={THREE.DoubleSide} />
      {borde && <Edges threshold={25} color={borde} />}
    </mesh>
  )
}
const Caja = ({ tam, ...p }) => <Pieza {...p}><boxGeometry args={tam} /></Pieza>
const Cil = ({ r, largo, lados = 20, ...p }) => <Pieza {...p}><cylinderGeometry args={[r, r, largo, lados]} /></Pieza>

/** Extruye un perfil lateral (x, y) a lo ancho del auto. */
function useExtrusion(dibujar, ancho, bisel = 0.05) {
  return useMemo(() => {
    const s = new THREE.Shape()
    dibujar(s)
    const g = new THREE.ExtrudeGeometry(s, { depth: ancho - bisel * 2, bevelEnabled: true, bevelThickness: bisel, bevelSize: bisel * 0.6, bevelSegments: 1, curveSegments: 8 })
    g.translate(0, 0, -(ancho - bisel * 2) / 2)
    return g
  }, [])
}

/** Polígono plano (ventanas, parabrisas) a partir de vértices 3D. */
function Panel({ puntos, color = VIDRIO, borde = '#7aa2c8', rayos }) {
  const g = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    const v = []
    for (let i = 1; i < puntos.length - 1; i++) v.push(...puntos[0], ...puntos[i], ...puntos[i + 1])
    geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
    geo.computeVertexNormals()
    return geo
  }, [])
  return <Pieza geometry={g} color={color} borde={borde} rayos={rayos} metal={0.7} />
}

function Rueda({ x, z }) {
  const lado = Math.sign(z)
  return (
    <group position={[x, 0.34, z]} rotation={[Math.PI / 2, 0, 0]}>
      <Cil r={0.34} largo={0.24} lados={24} color="#0d0f12" borde={GRIS} />
      <Cil r={0.21} largo={0.26} lados={10} color="#aab2bf" metal={0.8} borde="#dfe4ec" />
      <Cil r={0.06} largo={0.29} lados={8} color={GRIS} />
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i} rotation={[0, (i * Math.PI * 2) / 5, 0]}>
          <Caja tam={[0.05, 0.01, 0.13]} pos={[0, lado * 0.135, 0.11]} color={GRIS} />
        </group>
      ))}
    </group>
  )
}

function Auto({ rayos }) {
  const carroceria = useExtrusion((s) => {
    s.moveTo(-2.12, 0.42)
    s.lineTo(-1.74, 0.36)
    s.absarc(-1.31, 0.34, 0.43, Math.PI, 0, true) // paso de rueda trasero
    s.lineTo(0.89, 0.34)
    s.absarc(1.32, 0.34, 0.43, Math.PI, 0, true) // paso de rueda delantero
    s.lineTo(2.18, 0.42)
    s.lineTo(2.22, 0.88)
    s.lineTo(1.98, 0.99)
    s.lineTo(1.02, 1.11)
    s.lineTo(-2.1, 1.11)
    s.closePath()
  }, 1.76, 0.07)
  // Cabina RD1: parabrisas inclinado, techo plano y portón casi vertical.
  const techo = useExtrusion((s) => {
    s.moveTo(0.47, 1.66)
    s.lineTo(0.3, 1.72)
    s.lineTo(-1.93, 1.72)
    s.lineTo(-2.03, 1.66)
    s.closePath()
  }, 1.58, 0.04)

  const lados = [-1, 1]
  return (
    <group>
      <Pieza geometry={carroceria} color={ROJO} borde={LINEA} rayos={rayos} />
      <Pieza geometry={techo} color={ROJO} borde={LINEA} rayos={rayos} />

      {lados.map((l) => {
        const b = 0.875 * l, t = 0.785 * l // ancho en cintura y en techo
        const P = (x, y) => [x, y, y > 1.3 ? t : b]
        return (
          <group key={l}>
            <Panel rayos={rayos} puntos={[P(0.9, 1.15), P(0.48, 1.63), P(0.03, 1.63), P(0.03, 1.15)]} />
            <Panel rayos={rayos} puntos={[P(-0.07, 1.15), P(-0.07, 1.63), P(-0.93, 1.63), P(-0.93, 1.15)]} />
            <Panel rayos={rayos} puntos={[P(-1.03, 1.15), P(-1.03, 1.63), P(-1.79, 1.63), P(-1.85, 1.15)]} />
            {/* pilares */}
            {[[1.02, 0.47], [-0.02, -0.02], [-0.98, -0.98], [-2.08, -2.0]].map(([x0, x1], i) => (
              <Panel key={i} rayos={rayos} color={ROJO} borde={LINEA}
                puntos={[[x0 + 0.05, 1.11, b], [x1 + 0.05, 1.67, t], [x1 - 0.05, 1.67, t], [x0 - 0.05, 1.11, b]]} />
            ))}
            {/* manillas, moldura, estribo y espejo */}
            {[0.12, -0.82].map((x) => <Caja key={x} tam={[0.16, 0.04, 0.02]} pos={[x, 0.98, 0.89 * l]} color={NEGRO} />)}
            <Caja tam={[1.7, 0.09, 0.04]} pos={[0, 0.66, 0.885 * l]} color={GRIS} rayos={rayos} />
            <Caja tam={[1.74, 0.11, 0.1]} pos={[0, 0.36, 0.84 * l]} color={NEGRO} rayos={rayos} />
            <Caja tam={[0.12, 0.16, 0.24]} pos={[0.92, 1.18, 0.99 * l]} color={NEGRO} borde={GRIS} />
            {/* barras de techo */}
            <Caja tam={[1.9, 0.04, 0.05]} pos={[-0.75, 1.82, 0.66 * l]} color={NEGRO} borde="#8b94a3" />
            {[0.1, -1.6].map((x) => <Caja key={x} tam={[0.08, 0.07, 0.05]} pos={[x, 1.77, 0.66 * l]} color={NEGRO} />)}
            {/* focos y pilotos traseros altos */}
            <Caja tam={[0.08, 0.16, 0.42]} pos={[2.22, 0.82, 0.6 * l]} color="#fff6cf" borde="#fff" />
            <Caja tam={[0.07, 0.6, 0.15]} pos={[-2.13, 1.17, 0.78 * l]} color="#ff2d3d" borde="#ffb3b9" />
          </group>
        )
      })}

      <Panel rayos={rayos} puntos={[[1.02, 1.12, 0.83], [0.47, 1.67, 0.75], [0.47, 1.67, -0.75], [1.02, 1.12, -0.83]]} />
      <Panel rayos={rayos} puntos={[[-2.11, 1.18, 0.66], [-2.04, 1.63, 0.64], [-2.04, 1.63, -0.64], [-2.11, 1.18, -0.66]]} />
      {/* sunroof */}
      <Caja tam={[0.62, 0.02, 0.8]} pos={[-0.05, 1.765, 0]} color={VIDRIO} borde="#9cc9f5" metal={0.8} rayos={rayos} />
      {/* parrilla y parachoques */}
      <Caja tam={[0.05, 0.17, 0.68]} pos={[2.23, 0.81, 0]} color={NEGRO} borde="#aab2bf" />
      <Caja tam={[0.22, 0.27, 1.74]} pos={[2.18, 0.52, 0]} color={GRIS} borde="#8b94a3" rayos={rayos} />
      <Caja tam={[0.22, 0.26, 1.74]} pos={[-2.14, 0.52, 0]} color={GRIS} borde="#8b94a3" rayos={rayos} />
      {/* rueda de repuesto en el portón */}
      <group position={[-2.3, 0.94, 0.08]} rotation={[0, 0, Math.PI / 2]}>
        <Cil r={0.36} largo={0.24} lados={24} color={NEGRO} borde="#8b94a3" />
        <Cil r={0.24} largo={0.26} lados={24} color={ROJO} borde={LINEA} />
      </group>

      {[-1.31, 1.32].flatMap((x) => lados.map((l) => <Rueda key={`${x}${l}`} x={x} z={0.82 * l} />))}

      {/* mecánica: motor, caja, cardán, diferencial, amortiguadores y escape */}
      <Caja tam={[0.5, 0.42, 0.62]} pos={[1.55, 0.66, 0.08]} color="#7b8493" borde="#dfe4ec" />
      <Caja tam={[0.38, 0.3, 0.34]} pos={[1.34, 0.5, -0.42]} color="#5b6372" borde="#aab2bf" />
      <Cil r={0.05} largo={2.36} pos={[0.02, 0.33, 0]} rot={[0, 0, Math.PI / 2]} color="#cbd2dc" metal={0.8} />
      {[1.2, -1.16].map((x) => <Cil key={x} r={0.085} largo={0.09} lados={8} pos={[x, 0.33, 0]} rot={[0, 0, Math.PI / 2]} color="#eab308" />)}
      <Caja tam={[0.28, 0.24, 0.32]} pos={[-1.31, 0.34, 0]} color="#7b8493" borde="#dfe4ec" />
      {[-1.31, 1.32].map((x) => <Cil key={x} r={0.028} largo={1.45} pos={[x, 0.34, 0]} rot={[Math.PI / 2, 0, 0]} color={GRIS} />)}
      {[-1.31, 1.32].flatMap((x) => lados.map((l) => (
        <group key={`${x}${l}`} position={[x, 0.62, 0.62 * l]}>
          <Cil r={0.05} largo={0.5} color="#f59e0b" />
          {[-0.14, -0.05, 0.04, 0.13].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.085, 0.014, 6, 16]} />
              <meshStandardMaterial color="#d1d7e0" metalness={0.7} />
            </mesh>
          ))}
        </group>
      )))}
      {[0.66, -0.66].map((z) => <Caja key={z} tam={[3.6, 0.07, 0.09]} pos={[0, 0.38, z * 0.55]} color="#2f3540" borde="#6b7484" />)}
      <Cil r={0.04} largo={3.3} pos={[-0.5, 0.29, 0.45]} rot={[0, 0, Math.PI / 2]} color={GRIS} />
    </group>
  )
}

function Camara({ vista, controles }) {
  const { camera, size } = useThree()
  const meta = useRef(null)
  useEffect(() => {
    const p = new THREE.Vector3(...VISTAS[vista.id].pos)
    // En pantallas angostas se aleja la cámara para que el auto quepa.
    const aspecto = size.width / size.height
    if (aspecto < 1.35) p.sub(CENTRO).multiplyScalar(Math.min(1.35 / aspecto, 2)).add(CENTRO)
    meta.current = p
  }, [vista, size.width, size.height])
  useEffect(() => {
    const c = controles.current
    const soltar = () => (meta.current = null)
    c?.addEventListener('start', soltar)
    return () => c?.removeEventListener('start', soltar)
  }, [])
  useFrame((_, dt) => {
    if (!meta.current) return
    // Interpolar en coordenadas esféricas evita que la cámara atraviese el auto.
    const de = new THREE.Spherical().setFromVector3(camera.position.clone().sub(CENTRO))
    const a = new THREE.Spherical().setFromVector3(meta.current.clone().sub(CENTRO))
    const k = 1 - Math.exp(-6 * dt)
    let giro = a.theta - de.theta
    giro = Math.atan2(Math.sin(giro), Math.cos(giro))
    de.theta += giro * k
    de.phi += (a.phi - de.phi) * k
    de.radius += (a.radius - de.radius) * k
    camera.position.setFromSpherical(de).add(CENTRO)
    controles.current?.update()
    if (camera.position.distanceTo(meta.current) < 0.01) meta.current = null
  })
  return null
}

function Pin({ tarea, color, numero, activo, onSelect, capa }) {
  const boton = useRef(null)
  const cara = useMemo(() => new THREE.Vector3(...tarea.cara).normalize(), [tarea])
  const mirada = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera }) => {
    if (!boton.current) return
    const oculto = !activo && mirada.copy(camera.position).sub(CENTRO).normalize().dot(cara) < -0.15
    boton.current.style.opacity = oculto ? 0.22 : 1
  })
  return (
    <Html portal={capa} position={tarea.pos} center zIndexRange={activo ? [30, 30] : [20, 0]}>
      <button ref={boton} onClick={() => onSelect(tarea.id)} title={tarea.titulo} aria-label={tarea.titulo}
        className={`grid cursor-pointer place-items-center rounded-full border-2 border-white font-bold text-white shadow-lg transition-[transform,opacity] hover:scale-125 ${activo ? 'h-8 w-8 text-sm' : 'h-5 w-5 text-[10px] sm:h-6 sm:w-6 sm:text-[11px]'}`}
        style={{ background: color, boxShadow: activo ? `0 0 0 6px ${color}55` : undefined }}>
        {numero}
      </button>
    </Html>
  )
}

export default function Car3D({ pines, seleccion, onSelect, vista, onVista }) {
  const controles = useRef(null)
  const [rayos, setRayos] = useState(false)
  // Los pines se montan en una capa propia y después del primer render: si no, drei pierde el primero.
  const capa = useRef(null)
  const [lista, setLista] = useState(false)
  useEffect(() => setLista(true), [])
  useEffect(() => { if (vista.id === 'chasis') setRayos(false) }, [vista])
  return (
    <div className="relative h-full w-full" style={{ background: 'radial-gradient(circle at 50% 45%, #1b2433 0%, #0b0e13 72%)' }}>
      <Canvas camera={{ position: VISTAS.general.pos, fov: 38 }} dpr={[1, 2]}>
        <ambientLight intensity={1.1} />
        <directionalLight position={[5, 8, 4]} intensity={2.2} />
        <directionalLight position={[-6, 3, -5]} intensity={1.1} color="#9db8ff" />
        <directionalLight position={[0, -6, 2]} intensity={0.9} />
        <Auto rayos={rayos} />
        {vista.id !== 'chasis' && <gridHelper args={[14, 28, '#33415c', '#1c2435']} />}
        {lista && pines.map((p) => <Pin key={p.tarea.id} capa={capa} {...p} activo={p.tarea.id === seleccion} onSelect={onSelect} />)}
        <OrbitControls ref={controles} target={CENTRO.toArray()} enablePan={false} minDistance={3} maxDistance={14} />
        <Camara vista={vista} controles={controles} />
      </Canvas>
      <div ref={capa} className="absolute inset-0 overflow-hidden pointer-events-none [&_button]:pointer-events-auto" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 flex gap-1.5 overflow-x-auto p-2 sm:flex-wrap sm:justify-center">
        {Object.entries(VISTAS).map(([id, v]) => (
          <button key={id} onClick={() => onVista(id)} className={`boton pointer-events-auto shrink-0 bg-panel/90 ${vista.id === id ? '!border-honda !bg-honda' : ''}`}>{v.nombre}</button>
        ))}
        <button onClick={() => setRayos(!rayos)} aria-pressed={rayos} className={`boton pointer-events-auto shrink-0 bg-panel/90 ${rayos ? '!border-sky-400 text-sky-300' : ''}`}>Rayos X</button>
      </div>
    </div>
  )
}
