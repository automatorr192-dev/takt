import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, RoundedBox } from '@react-three/drei'
import { ACESFilmicToneMapping, Group, MathUtils, MeshPhysicalMaterial, MeshStandardMaterial } from 'three'
import Bracelet from './Bracelet'
import { dialTexture, gearGeometry, handGeometry, ringGeometry } from './watchGeometry'

export type WatchSceneProps = {
  progress: number
  progressRef?: { current: number }
  dialColor: string
  reducedMotion?: boolean
  compact?: boolean
  onReady?: () => void
}

const PI = Math.PI
const smooth = (a: number, b: number, value: number) => MathUtils.smoothstep(value, a, b)
const wheels = [
  { x: -.52, y: .43, r: .44, t: 28 },
  { x: .14, y: .25, r: .29, t: 19 },
  { x: .57, y: .1, r: .21, t: 14 },
  { x: .44, y: -.47, r: .38, t: 24 },
  { x: -.3, y: -.45, r: .43, t: 27 },
  { x: -.78, y: -.16, r: .19, t: 12 },
]

function Watch({ progress, progressRef, dialColor, reducedMotion, compact, onReady }: WatchSceneProps) {
  const root = useRef<Group>(null!)
  const lid = useRef<Group>(null!)
  const face = useRef<Group>(null!)
  const hands = useRef<Group>(null!)
  const bridge = useRef<Group>(null!)
  const back = useRef<Group>(null!)
  const gears = useRef<Group>(null!)
  const current = useRef(0)
  const { invalidate, camera } = useThree()
  const ready = useRef(onReady)
  ready.current = onReady
  const assets = useMemo(() => ({
    steel: new MeshStandardMaterial({ color: '#c7cbd0', metalness: 1, roughness: .32, envMapIntensity: 1.05 }),
    polished: new MeshStandardMaterial({ color: '#e4e3dc', metalness: 1, roughness: .23, envMapIntensity: 1.15 }),
    dark: new MeshStandardMaterial({ color: '#2d3338', metalness: .95, roughness: .3 }),
    gold: new MeshStandardMaterial({ color: '#c7a668', metalness: .9, roughness: .29 }),
    jewel: new MeshPhysicalMaterial({ color: '#952d4e', metalness: .25, roughness: .19, clearcoat: 1 }),
    lume: new MeshStandardMaterial({ color: '#e1e4d0', metalness: .2, roughness: .35 }),
    case: ringGeometry(1.025, 1.24, .38),
    bezel: ringGeometry(1.025, 1.19, .13),
    chapter: ringGeometry(.94, 1.055, .085),
    rear: ringGeometry(.88, 1.16, .09),
    plate: ringGeometry(.76, 1.02, .05),
    balance: ringGeometry(.22, .26, .035),
    gear: wheels.map(w => gearGeometry(w.r, w.t)),
    hour: handGeometry(.63, .078),
    minute: handGeometry(.9, .058),
    markings: dialTexture(),
  }), [])

  useEffect(() => () => {
    Object.values(assets).forEach(value => {
      if (Array.isArray(value)) value.forEach(item => item.dispose())
      else value.dispose()
    })
  }, [assets])
  useEffect(() => {
    const id = requestAnimationFrame(() => ready.current?.())
    return () => cancelAnimationFrame(id)
  }, [])
  useLayoutEffect(() => { invalidate() }, [progress, compact, reducedMotion, invalidate])
  useEffect(() => {
    if (compact) return
    const update = () => invalidate()
    addEventListener('takt:scroll', update)
    return () => removeEventListener('takt:scroll', update)
  }, [compact, invalidate])

  useFrame(() => {
    const incoming = progressRef?.current ?? progress
    const target = compact || reducedMotion ? 0 : MathUtils.clamp(Number.isFinite(incoming) ? incoming : 0, 0, 1)
    current.current = target
    const p = current.current
    const part = (index: number) => smooth(.08 + index * .11, .19 + index * .11, p)
      * (1 - smooth(.75 + (4 - index) * .05, .8 + (4 - index) * .05, p))
    const crystal = part(0)
    const pointers = part(1)
    const dial = part(2)
    const bridges = part(3)
    const rear = part(4)
    const presentation = smooth(0, .08, p) * (1 - smooth(.95, 1, p))
    const orbit = Math.sin(p * PI) * presentation
    root.current.rotation.set(-.18 - presentation * .07, -.28 - presentation * .4 + orbit * .1, -.23 + presentation * .12)
    root.current.position.x = presentation * .35
    root.current.position.y = -presentation * .3
    root.current.scale.setScalar(compact ? 1.13 : 1.3 - presentation * .34)
    lid.current.position.set(-1.95 * crystal, 1.4 * crystal, .48 + crystal * 1.6)
    lid.current.rotation.set(.16 * crystal, -.12 * crystal, -.12 * crystal)
    face.current.position.set(-1.9 * dial, -1.4 * dial, .25 + dial * 1.15)
    face.current.rotation.set(.12 * dial, .26 * dial, .12 * dial)
    hands.current.position.set(.4 * pointers, 2.95 * pointers, .31 + pointers * 1.2)
    hands.current.rotation.set(-.08 * pointers, .12 * pointers, -.14 * pointers)
    bridge.current.position.set(2.15 * bridges, 1.35 * bridges, .08 + bridges * .55)
    bridge.current.rotation.set(.08 * bridges, -.18 * bridges, .16 * bridges)
    gears.current.position.z = -.065
    back.current.position.set(2.5 * rear, -1.3 * rear, -.28 - rear * .65)
    back.current.rotation.set(-.1 * rear, .28 * rear, -.1 * rear)
    camera.position.set(orbit * .45, presentation * .12, 14.8 - presentation * .65)
    camera.lookAt(0, 0, 0)
    gears.current.children.forEach((wheel, index) => {
      wheel.rotation.z = p * (index % 2 ? -1 : 1) * (28 / wheels[index].t) * 8
    })
  })

  const metal = assets.steel
  const polish = assets.polished
  return <group ref={root}>
    <mesh geometry={assets.case} material={metal} />
    <mesh position={[0, 0, .19]} geometry={assets.bezel} material={polish} />
    <mesh position={[0, 0, -.18]} geometry={assets.bezel} material={polish} />
    {[-1, 1].map(side => <group key={side}>
      {[-1, 1].map(x => <RoundedBox key={x} args={[.22, .66, .36]} radius={.065} smoothness={3} position={[x * .77, side * 1.12, -.045]} rotation={[side * -.14, 0, x * side * -.09]} material={metal} />)}

    </group>)}
    <Bracelet steel={metal} polished={polish} />
    <group position={[1.33, .035, 0]} rotation={[0, 0, -PI / 2]}>
      <mesh material={polish}><cylinderGeometry args={[.15, .15, .25, 40]} /></mesh>
      {Array.from({ length: 20 }, (_, i) => <mesh key={i} position={[Math.sin(i / 20 * PI * 2) * .15, 0, Math.cos(i / 20 * PI * 2) * .15]} material={metal}><boxGeometry args={[.022, .19, .022]} /></mesh>)}
      <mesh position={[0, .13, 0]} material={polish}><cylinderGeometry args={[.115, .115, .025, 32]} /></mesh>
    </group>

    <group ref={back} position={[0, 0, -.28]}>
      <mesh geometry={assets.rear} material={polish} />
      <mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[.9, .9, .025, 64]} /><meshPhysicalMaterial color="#c9dbe2" transparent opacity={.08} roughness={.08} depthWrite={false} /></mesh>
      <mesh position={[0, 0, -.03]} geometry={assets.rear} material={metal} scale={.79} />
      {Array.from({ length: 6 }, (_, i) => <Screw key={i} x={Math.cos(i / 6 * PI * 2) * 1.02} y={Math.sin(i / 6 * PI * 2) * 1.02} z={-.055} material={metal} />)}
    </group>
    <mesh position={[0, 0, -.14]} geometry={assets.plate} material={assets.dark} />
    <group ref={gears}>
      {wheels.map((wheel, i) => <group key={i} position={[wheel.x, wheel.y, i % 2 * .035]}>
        <mesh geometry={assets.gear[i]} material={i === 2 ? polish : assets.gold} />
        <mesh material={metal} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[.036, .036, .15, 16]} /></mesh>
        <mesh position={[0, 0, .055]} material={assets.jewel}><sphereGeometry args={[.037, 12, 8]} /></mesh>
      </group>)}
    </group>
    <group ref={bridge} position={[0, 0, .08]}>
      {[[-.54, .61, -.48], [.34, -.42, .64], [.6, .44, -.7]].map(([x, y, rotation], i) => <group key={i} position={[x, y, .015]} rotation={[0, 0, rotation]}>
        <RoundedBox args={[.24, .65, .065]} radius={.07} smoothness={3} material={metal} />
        <Screw x={0} y={.22} z={.045} material={polish} />
        <mesh position={[0, -.2, .05]} material={assets.jewel}><sphereGeometry args={[.045, 12, 8]} /></mesh>
      </group>)}
      <group position={[-.5, -.45, .015]}>
        <mesh geometry={assets.balance} material={assets.gold} />
        <mesh material={polish}><boxGeometry args={[.48, .027, .025]} /></mesh>
        <mesh material={polish}><boxGeometry args={[.027, .48, .025]} /></mesh>
      </group>
    </group>

    <group ref={face} position={[0, 0, .25]}>
      <mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[1.035, 1.035, .038, 96]} /><meshPhysicalMaterial color={dialColor || '#0755db'} metalness={.08} roughness={.36} envMapIntensity={.18} toneMapped={dialColor !== '#0755db'} clearcoat={.12} clearcoatRoughness={.32} /></mesh>
      <mesh position={[0, 0, .025]}><circleGeometry args={[1.018, 96]} /><meshBasicMaterial map={assets.markings} transparent depthWrite={false} /></mesh>
      <mesh geometry={assets.chapter} material={polish} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = i / 12 * PI * 2
        return <group key={i} position={[Math.sin(a) * .855, Math.cos(a) * .855, .055]} rotation={[0, 0, -a]}>
          <RoundedBox args={[i === 0 ? .085 : .055, .175, .035]} radius={.009} smoothness={2} material={polish} />
          <mesh position={[0, 0, .022]} material={assets.lume}><boxGeometry args={[i === 0 ? .045 : .023, .125, .007]} /></mesh>
        </group>
      })}
      <group position={[.58, 0, .046]}>
        <RoundedBox args={[.22, .145, .025]} radius={.008} material={polish} />
        <mesh position={[0, 0, .016]}><planeGeometry args={[.175, .106]} /><meshStandardMaterial color="#e7e1ce" roughness={.6} /></mesh>
        <mesh position={[-.034, 0, .021]} material={assets.dark}><boxGeometry args={[.013, .064, .003]} /></mesh>
        <mesh position={[.025, .026, .021]} material={assets.dark}><boxGeometry args={[.053, .011, .003]} /></mesh>
        <mesh position={[.041, -.002, .021]} rotation={[0, 0, -.4]} material={assets.dark}><boxGeometry args={[.012, .065, .003]} /></mesh>
      </group>
    </group>
    <group ref={hands} position={[0, 0, .31]}>
      <group rotation={[0, 0, PI / 3 - .087]}>
        <mesh geometry={assets.hour} material={polish} />
        <mesh position={[0, .29, .037]} material={assets.lume}><boxGeometry args={[.023, .39, .006]} /></mesh>
      </group>
      <group position={[0, 0, .043]} rotation={[0, 0, -PI / 3]}>
        <mesh geometry={assets.minute} material={polish} />
        <mesh position={[0, .43, .037]} material={assets.lume}><boxGeometry args={[.018, .55, .006]} /></mesh>
      </group>
      <group position={[0, 0, .1]} rotation={[0, 0, PI * .91]}>
        <mesh position={[0, .32, 0]}><boxGeometry args={[.012, 1.12, .014]} /><meshStandardMaterial color="#c2a46f" metalness={.9} roughness={.22} /></mesh>
      </group>
      <mesh position={[0, 0, .13]} material={polish}><sphereGeometry args={[.061, 24, 12]} /></mesh>
    </group>
    <group ref={lid} position={[0, 0, .48]}>
      <mesh geometry={assets.bezel} material={polish} />
      <mesh position={[0, 0, .015]} scale={[1, 1, .045]}>
        <sphereGeometry args={[1.033, 64, 20]} />
        <meshBasicMaterial color="#dbeaf0" transparent opacity={.02} depthWrite={false} side={2} />
      </mesh>
    </group>
  </group>
}

function Screw({ x, y, z, material }: { x: number; y: number; z: number; material: MeshStandardMaterial }) {
  return <group position={[x, y, z]}>
    <mesh rotation={[PI / 2, 0, 0]} material={material}><cylinderGeometry args={[.043, .043, .025, 16]} /></mesh>
    <mesh position={[0, 0, .016]}><boxGeometry args={[.056, .009, .005]} /><meshStandardMaterial color="#333b40" metalness={.7} roughness={.4} /></mesh>
  </group>
}

export default function WatchScene(props: WatchSceneProps) {
  return <Canvas
    style={{ width: '100%', height: '100%', background: 'transparent' }}
    camera={{ position: [0, 0, 14.8], fov: 33, near: .1, far: 60 }}
    dpr={[1, props.compact ? 1.25 : 1.5]}
    frameloop="demand"
    gl={{ alpha: true, antialias: true, powerPreference: 'high-performance', toneMapping: ACESFilmicToneMapping }}
    onCreated={({ gl }) => { gl.setClearColor(0x000000, 0); gl.toneMappingExposure = 1 }}
    fallback={<span role="img" aria-label="Механические часы TAKT" />}
  >
    <ambientLight intensity={.24} />
    <directionalLight position={[4, 5, 7]} intensity={1.35} color="#fff0db" />
    <directionalLight position={[-4, -2, 3]} intensity={.4} color="#c6dbe7" />
    <Suspense fallback={null}>
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.6} color="#fff4df" position={[-3, 4, 5]} scale={[4, 7, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.8} color="#e0edf7" position={[4, 1, 3]} scale={[3, 7, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.3} color="#ffffff" position={[0, -4, 4]} scale={[5, 1.5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.6} color="#fff1d5" position={[0, 3, -4]} scale={[4, 3, 1]} target={[0, 0, 0]} />
      </Environment>
      <Watch {...props} />
    </Suspense>
  </Canvas>
}
