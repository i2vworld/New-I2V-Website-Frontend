import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import logoUrl from '../../assets/brand/i2v-logo.png'

const RED = '#d71920'
const ORANGE = '#ff5a1f'

const rotorPositions = [
  [0.82, 0.17, 0.82],
  [-0.82, 0.17, 0.82],
  [0.82, 0.17, -0.82],
  [-0.82, 0.17, -0.82],
]

function useRadialTexture(inner, mid, outer) {
  return useMemo(() => {
    const size = 128
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const context = canvas.getContext('2d')
    const gradient = context.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2,
    )
    gradient.addColorStop(0, inner)
    gradient.addColorStop(0.45, mid)
    gradient.addColorStop(1, outer)
    context.fillStyle = gradient
    context.fillRect(0, 0, size, size)

    const texture = new THREE.CanvasTexture(canvas)
    texture.needsUpdate = true
    return texture
  }, [inner, mid, outer])
}

function LogoDecal() {
  const [texture, setTexture] = useState(null)
  const invalidate = useThree((state) => state.invalidate)

  useEffect(() => {
    let active = true
    const image = new Image()
    image.decoding = 'async'

    image.onload = () => {
      if (!active) {
        return
      }

      const canvas = document.createElement('canvas')
      canvas.width = 252
      canvas.height = 210
      const context = canvas.getContext('2d')
      context.clearRect(0, 0, canvas.width, canvas.height)
      context.drawImage(image, 0, 0, canvas.width, canvas.height)

      const generated = new THREE.CanvasTexture(canvas)
      generated.colorSpace = THREE.SRGBColorSpace
      generated.anisotropy = 4
      generated.needsUpdate = true
      setTexture(generated)
      invalidate()
    }

    image.src = logoUrl

    return () => {
      active = false
      image.onload = null
    }
  }, [invalidate])

  useEffect(
    () => () => {
      texture?.dispose()
    },
    [texture],
  )

  if (!texture) {
    return null
  }

  return (
    <mesh position={[0, 0.04, 0.508]} renderOrder={10}>
      <planeGeometry args={[0.48, 0.4]} />
      <meshBasicMaterial
        map={texture}
        transparent
        alphaTest={0.01}
        side={THREE.DoubleSide}
        toneMapped={false}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  )
}

function Rotor({ position, propRef, flameRef }) {
  return (
    <group position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.235, 0.018, 8, 28]} />
        <meshStandardMaterial
          color="#f7f8f9"
          metalness={0.45}
          roughness={0.28}
        />
      </mesh>

      <mesh
        position={[0, 0.012, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[0.205, 0.012, 8, 28]} />
        <meshStandardMaterial
          color={RED}
          emissive={RED}
          emissiveIntensity={2.6}
          toneMapped={false}
        />
      </mesh>

      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.06, 12]} />
        <meshStandardMaterial
          color="#d7dbdf"
          metalness={0.8}
          roughness={0.22}
        />
      </mesh>

      <group ref={propRef} position={[0, 0.085, 0]}>
        <mesh>
          <boxGeometry args={[0.4, 0.006, 0.035]} />
          <meshStandardMaterial
            color="#2d3339"
            metalness={0.6}
            roughness={0.35}
          />
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[0.4, 0.006, 0.035]} />
          <meshStandardMaterial
            color="#2d3339"
            metalness={0.6}
            roughness={0.35}
          />
        </mesh>
      </group>

      <mesh position={[0, -0.08, 0]}>
        <cylinderGeometry args={[0.05, 0.065, 0.09, 10]} />
        <meshStandardMaterial
          color="#373d43"
          metalness={0.8}
          roughness={0.3}
        />
      </mesh>

      <mesh ref={flameRef} position={[0, -0.2, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.065, 0.19, 8]} />
        <meshBasicMaterial
          color="#ff6a1f"
          transparent
          opacity={0.55}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}

function Body() {
  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <capsuleGeometry args={[0.24, 0.52, 6, 14]} />
        <meshStandardMaterial
          color="#f5f6f7"
          metalness={0.42}
          roughness={0.3}
        />
      </mesh>

      <mesh position={[0, -0.17, 0]}>
        <boxGeometry args={[0.44, 0.075, 0.66]} />
        <meshStandardMaterial
          color="#343a40"
          metalness={0.7}
          roughness={0.34}
        />
      </mesh>

      <mesh position={[0, 0.14, -0.02]} scale={[1.15, 0.48, 1.25]}>
        <sphereGeometry args={[0.24, 18, 12]} />
        <meshStandardMaterial
          color="#1c2228"
          metalness={0.72}
          roughness={0.16}
        />
      </mesh>

      <mesh position={[0, 0.035, 0.47]}>
        <sphereGeometry args={[0.13, 12, 10]} />
        <meshStandardMaterial
          color="#f5f6f7"
          metalness={0.42}
          roughness={0.3}
        />
      </mesh>

      <mesh position={[0, 0.035, -0.47]}>
        <boxGeometry args={[0.18, 0.07, 0.12]} />
        <meshStandardMaterial
          color="#f5f6f7"
          metalness={0.42}
          roughness={0.3}
        />
      </mesh>

      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.245, 0.02, 0]}>
            <boxGeometry args={[0.018, 0.032, 0.5]} />
            <meshStandardMaterial
              color={RED}
              emissive={RED}
              emissiveIntensity={1.1}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[side * 0.19, 0.02, 0.12]}>
            <boxGeometry args={[0.035, 0.1, 0.26]} />
            <meshStandardMaterial
              color="#20262c"
              metalness={0.6}
              roughness={0.35}
            />
          </mesh>
        </group>
      ))}

      <mesh position={[0, -0.2, 0.25]}>
        <sphereGeometry args={[0.075, 12, 10]} />
        <meshStandardMaterial
          color="#171b1f"
          metalness={0.8}
          roughness={0.22}
        />
      </mesh>
      <mesh position={[0, -0.2, 0.32]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 0.04, 12]} />
        <meshStandardMaterial
          color="#101317"
          metalness={0.8}
          roughness={0.15}
        />
      </mesh>
      <mesh position={[0, -0.2, 0.345]}>
        <sphereGeometry args={[0.012, 8, 8]} />
        <meshStandardMaterial
          color={RED}
          emissive={RED}
          emissiveIntensity={2.2}
          toneMapped={false}
        />
      </mesh>

      <mesh rotation={[0, Math.PI / 4, 0]} position={[0, 0.02, 0]}>
        <boxGeometry args={[1.95, 0.055, 0.105]} />
        <meshStandardMaterial
          color="#f0f2f4"
          metalness={0.5}
          roughness={0.3}
        />
      </mesh>
      <mesh rotation={[0, -Math.PI / 4, 0]} position={[0, 0.02, 0]}>
        <boxGeometry args={[1.95, 0.055, 0.105]} />
        <meshStandardMaterial
          color="#f0f2f4"
          metalness={0.5}
          roughness={0.3}
        />
      </mesh>

      <mesh rotation={[0, Math.PI / 4, 0]} position={[0, -0.012, 0]}>
        <boxGeometry args={[1.7, 0.012, 0.08]} />
        <meshStandardMaterial
          color="#3a4046"
          metalness={0.7}
          roughness={0.4}
        />
      </mesh>
      <mesh rotation={[0, -Math.PI / 4, 0]} position={[0, -0.012, 0]}>
        <boxGeometry args={[1.7, 0.012, 0.08]} />
        <meshStandardMaterial
          color="#3a4046"
          metalness={0.7}
          roughness={0.4}
        />
      </mesh>

      <mesh position={[0, 0.245, -0.02]}>
        <boxGeometry args={[0.14, 0.03, 0.28]} />
        <meshStandardMaterial
          color={RED}
          emissive={RED}
          emissiveIntensity={1.2}
          toneMapped={false}
        />
      </mesh>

      <pointLight
        position={[0, -0.24, 0.1]}
        color={ORANGE}
        intensity={0.8}
        distance={2.4}
      />
    </group>
  )
}

function TravelDot({ dotRef }) {
  return (
    <mesh ref={dotRef} position={[0, 0, 0]}>
      <sphereGeometry args={[0.035, 12, 12]} />
      <meshBasicMaterial
        color={ORANGE}
        transparent
        opacity={0.9}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  )
}

function DustField({ reducedMotion, progressRef }) {
  const puffTexture = useRadialTexture(
    'rgba(255,255,255,0.9)',
    'rgba(255,255,255,0.28)',
    'rgba(255,255,255,0)',
  )
  const puffsRef = useRef()
  const dustRef = useRef()
  const sparkRef = useRef()

  const puffs = useMemo(
    () =>
      Array.from({ length: 12 }, (_, index) => ({
        x: ((index % 3) - 1) * 0.62 + (Math.random() - 0.5) * 0.32,
        y: -0.22 - (index % 2) * 0.16,
        z: -0.25 - index * 0.16 - Math.random() * 0.18,
        size: 0.45 + Math.random() * 0.35,
        opacity: 0.38 + Math.random() * 0.18,
        tint:
          index % 3 === 0
            ? '#b4bac0'
            : index % 3 === 1
              ? '#8a9298'
              : '#6f777d',
      })),
    [],
  )

  const dustGeometry = useMemo(() => {
    const count = 34
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const palette = [
      new THREE.Color('#778087'),
      new THREE.Color('#a8afb4'),
      new THREE.Color('#c2c8cc'),
    ]

    for (let index = 0; index < count; index += 1) {
      positions[index * 3] = (Math.random() - 0.5) * 2.3
      positions[index * 3 + 1] = -0.55 + Math.random() * 1.2
      positions[index * 3 + 2] = -1.8 + Math.random() * 2.2
      const color = palette[index % palette.length]
      colors[index * 3] = color.r
      colors[index * 3 + 1] = color.g
      colors[index * 3 + 2] = color.b
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return geometry
  }, [])

  const sparkGeometry = useMemo(() => {
    const count = 8
    const positions = new Float32Array(count * 3)

    for (let index = 0; index < count; index += 1) {
      positions[index * 3] = (Math.random() - 0.5) * 1.6
      positions[index * 3 + 1] = -0.4 + Math.random() * 0.7
      positions[index * 3 + 2] = -1.4 + Math.random() * 1.2
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return geometry
  }, [])

  useFrame((state, delta) => {
    if (reducedMotion) {
      return
    }

    const time = state.clock.elapsedTime
    const step = Math.min(delta, 0.05)
    const progress = Math.min(1, progressRef.current)
    const burst = Math.sin(Math.PI * progress)

    if (puffsRef.current) {
      puffsRef.current.children.forEach((puff, index) => {
        const data = puffs[index]
        const grow = 0.75 + progress * 2.5
        puff.scale.set(data.size * grow, data.size * grow, 1)
        puff.position.x =
          data.x * (1 + progress * 0.7) + Math.sin(time * 0.8 + index) * 0.03
        puff.position.y = data.y - progress * 0.18
        puff.position.z = data.z - progress * 0.35
        if (puff.material) {
          puff.material.opacity = data.opacity * burst
        }
      })
    }

    if (dustRef.current) {
      const attribute =
        dustRef.current.geometry.getAttribute('position')
      const array = attribute.array
      for (let index = 0; index < array.length; index += 3) {
        array[index] += Math.sin(time * 0.7 + index) * 0.0018
        array[index + 1] += step * (0.05 + ((index / 3) % 3) * 0.018)
        array[index + 2] -= step * 0.028
        if (array[index + 1] > 0.85) {
          array[index + 1] = -0.55
        }
        if (array[index + 2] < -2.1) {
          array[index + 2] = 0.4
        }
      }
      attribute.needsUpdate = true
    }

    if (sparkRef.current) {
      const attribute =
        sparkRef.current.geometry.getAttribute('position')
      const array = attribute.array
      for (let index = 0; index < array.length; index += 3) {
        array[index] += Math.sin(time * 2.2 + index) * 0.0025
        array[index + 1] += step * 0.16
        if (array[index + 1] > 0.7) {
          array[index + 1] = -0.4
        }
      }
      attribute.needsUpdate = true
    }
  })

  if (reducedMotion) {
    return null
  }

  return (
    <>
      <group ref={puffsRef}>
        {puffs.map((puff, index) => (
          <mesh
            key={index}
            position={[puff.x, puff.y, puff.z]}
            scale={[puff.size, puff.size, 1]}
            renderOrder={2}
          >
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              map={puffTexture}
              color={puff.tint}
              transparent
              opacity={0}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>

      <points ref={dustRef} geometry={dustGeometry}>
        <pointsMaterial
          size={0.055}
          vertexColors
          transparent
          opacity={0.68}
          depthWrite={false}
          sizeAttenuation
          toneMapped={false}
        />
      </points>

      <points ref={sparkRef} geometry={sparkGeometry}>
        <pointsMaterial
          size={0.06}
          color={ORANGE}
          transparent
          opacity={0.9}
          depthWrite={false}
          sizeAttenuation
          toneMapped={false}
        />
      </points>
    </>
  )
}

function SoftShadow({ reducedMotion, progressRef }) {
  const shadowTexture = useRadialTexture(
    'rgba(0,0,0,0.5)',
    'rgba(0,0,0,0.18)',
    'rgba(0,0,0,0)',
  )
  const shadowRef = useRef()

  useFrame(() => {
    if (!shadowRef.current) {
      return
    }

    const progress = reducedMotion ? 1 : Math.min(1, progressRef.current)
    shadowRef.current.material.opacity = 0.3 * progress
    const scale = 2.1 + progress * 0.5
    shadowRef.current.scale.set(scale, scale * 0.64, 1)
  })

  return (
    <mesh
      ref={shadowRef}
      position={[0, -0.56, -0.02]}
      rotation={[-Math.PI / 2, 0, 0]}
      renderOrder={1}
    >
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        map={shadowTexture}
        transparent
        opacity={0.16}
        depthWrite={false}
      />
    </mesh>
  )
}

function Drone({ reducedMotion, onSettled, progressRef }) {
  const group = useRef()
  const propRefs = useRef([])
  const flameRefs = useRef([])
  const dotRef = useRef()
  const startRef = useRef(0)
  const spinRef = useRef(0)
  const settledRef = useRef(false)

  useEffect(() => {
    if (reducedMotion && !settledRef.current) {
      settledRef.current = true
      progressRef.current = 1
      onSettled?.()
    }
  }, [onSettled, progressRef, reducedMotion])

  useFrame((state, delta) => {
    const drone = group.current
    if (!drone) {
      return
    }

    if (reducedMotion) {
      return
    }

    const time = state.clock.elapsedTime
    if (!startRef.current) {
      startRef.current = time
    }

    const elapsed = time - startRef.current
    const duration = 0.95
    const progress = Math.min(1, elapsed / duration)
    const eased = 1 - Math.pow(1 - progress, 3)
    const settle = Math.min(1, Math.max(0, (progress - 0.7) / 0.3))
    const hover = Math.sin(time * 1.7) * 0.035 * settle
    progressRef.current = progress

    if (progress >= 1 && !settledRef.current) {
      settledRef.current = true
      onSettled?.()
    }

    drone.position.set(0, hover, -5.4 * (1 - eased))
    drone.scale.setScalar(0.035 + 0.965 * eased)
    drone.rotation.x = 0.06
    drone.rotation.z = Math.sin(time * 1.15) * 0.015 * progress
    drone.rotation.y =
      progress >= 1 ? Math.sin(time * 0.72) * 0.055 : 0

    if (dotRef.current) {
      const remaining = Math.max(0, 1 - progress)
      dotRef.current.visible = remaining > 0.02
      dotRef.current.scale.setScalar(0.55 + progress * 1.2)
      if (dotRef.current.material) {
        dotRef.current.material.opacity = remaining * 0.85
      }
    }

    spinRef.current += Math.min(delta, 0.05) * (7 + 32 * eased)
    propRefs.current.forEach((prop) => {
      if (prop) {
        prop.rotation.y = spinRef.current
      }
    })

    flameRefs.current.forEach((flame, index) => {
      if (!flame) {
        return
      }
      const flicker =
        0.72 +
        Math.sin(time * 17 + index * 1.6) * 0.16 +
        Math.sin(time * 29 + index * 0.9) * 0.1
      flame.scale.y = flicker
      if (flame.material) {
        flame.material.opacity =
          (0.18 + 0.32 * eased) * (0.6 + flicker * 0.4)
      }
    })
  })

  return (
    <>
      <group
        ref={group}
        position={reducedMotion ? [0, 0, 0] : [0, 0, -5.4]}
        scale={reducedMotion ? 1 : 0.035}
        rotation={[0.06, 0, 0]}
      >
        <Body />
        <LogoDecal />
        {rotorPositions.map((position, index) => (
          <Rotor
            key={position.join('-')}
            position={position}
            propRef={(node) => {
              propRefs.current[index] = node
            }}
            flameRef={(node) => {
              flameRefs.current[index] = node
            }}
          />
        ))}
      </group>

      {!reducedMotion ? <TravelDot dotRef={dotRef} /> : null}
    </>
  )
}

export default function DroneScene({ reducedMotion = false, onSettled }) {
  const progressRef = useRef(0)

  return (
    <Canvas
      dpr={[1, 1.65]}
      camera={{ position: [0, 1.1, 5.2], fov: 26 }}
      frameloop={reducedMotion ? 'demand' : 'always'}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
        preserveDrawingBuffer: false,
      }}
    >
      <hemisphereLight args={['#ffffff', '#c7cdd3', 1.5]} />
      <directionalLight position={[3, 5, 4]} intensity={3} />
      <directionalLight position={[-3, 2, 2]} intensity={0.7} />
      <Drone
        reducedMotion={reducedMotion}
        onSettled={onSettled}
        progressRef={progressRef}
      />
      <DustField
        reducedMotion={reducedMotion}
        progressRef={progressRef}
      />
      <SoftShadow
        reducedMotion={reducedMotion}
        progressRef={progressRef}
      />
    </Canvas>
  )
}
