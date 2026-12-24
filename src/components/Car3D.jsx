import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Html, Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import Auto from './Auto.jsx'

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
        <ambientLight intensity={0.55} />
        <directionalLight position={[5, 8, 4]} intensity={1.7} />
        <directionalLight position={[-6, 3, -5]} intensity={0.8} color="#9db8ff" />
        <directionalLight position={[0, -6, 2]} intensity={0.8} />
        {/* reflejos de estudio generados en el navegador (no descarga nada) */}
        <Environment resolution={256} frames={1}>
          <Lightformer intensity={2.2} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[8, 3, 1]} />
          <Lightformer intensity={1.1} position={[0, 1.5, 6]} rotation-y={Math.PI} scale={[10, 1.2, 1]} />
          <Lightformer intensity={1.1} position={[0, 1.5, -6]} scale={[10, 1.2, 1]} />
          <Lightformer intensity={0.9} position={[7, 2, 0]} rotation-y={-Math.PI / 2} scale={[4, 2, 1]} />
          <Lightformer intensity={0.6} position={[-7, 2, 0]} rotation-y={Math.PI / 2} scale={[4, 2, 1]} />
        </Environment>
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
