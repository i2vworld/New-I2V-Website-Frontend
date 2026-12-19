import { useEffect, useRef, useState } from 'react'

const MAX_PARTICLES = 200
const SPRITE_SIZE = 128

const COLORS = {
  neon: [57, 255, 20],
  emerald: [0, 200, 120],
  aurora: [0, 255, 157],
  turquoise: [0, 221, 187],
  deepGreen: [6, 77, 55],
  mint: [224, 255, 240],
  white: [255, 255, 255],
}

function useTrailEnabled() {
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return undefined
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')

    const update = () => {
      setEnabled(!reduced.matches && finePointer.matches)
    }

    update()
    reduced.addEventListener?.('change', update)
    finePointer.addEventListener?.('change', update)

    return () => {
      reduced.removeEventListener?.('change', update)
      finePointer.removeEventListener?.('change', update)
    }
  }, [])

  return enabled
}

function createSprite(stops, size = SPRITE_SIZE) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size

  const context = canvas.getContext('2d')
  if (!context) {
    return canvas
  }

  const center = size / 2
  const gradient = context.createRadialGradient(center, center, 0, center, center, center)

  for (const [offset, color] of stops) {
    gradient.addColorStop(offset, color)
  }

  context.fillStyle = gradient
  context.fillRect(0, 0, size, size)
  return canvas
}

const rgba = ([r, g, b], alpha) => `rgba(${r}, ${g}, ${b}, ${alpha})`

export function GlowingCursorTrail() {
  const enabled = useTrailEnabled()
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!enabled) {
      return undefined
    }

    const canvas = canvasRef.current
    if (!canvas) {
      return undefined
    }

    const context = canvas.getContext('2d')
    if (!context) {
      return undefined
    }

    const sprites = {
      deepGreen: createSprite([
        [0, rgba(COLORS.deepGreen, 0.9)],
        [0.15, rgba(COLORS.deepGreen, 0.56)],
        [0.42, rgba(COLORS.deepGreen, 0.2)],
        [0.74, rgba(COLORS.deepGreen, 0.05)],
        [1, rgba(COLORS.deepGreen, 0)],
      ]),
      turquoise: createSprite([
        [0, rgba(COLORS.turquoise, 0.88)],
        [0.16, rgba(COLORS.turquoise, 0.56)],
        [0.42, rgba(COLORS.turquoise, 0.2)],
        [0.74, rgba(COLORS.turquoise, 0.05)],
        [1, rgba(COLORS.turquoise, 0)],
      ]),
      emerald: createSprite([
        [0, rgba(COLORS.emerald, 0.9)],
        [0.16, rgba(COLORS.emerald, 0.6)],
        [0.42, rgba(COLORS.emerald, 0.22)],
        [0.74, rgba(COLORS.emerald, 0.05)],
        [1, rgba(COLORS.emerald, 0)],
      ]),
      aurora: createSprite([
        [0, rgba(COLORS.aurora, 0.9)],
        [0.16, rgba(COLORS.aurora, 0.58)],
        [0.42, rgba(COLORS.aurora, 0.2)],
        [0.74, rgba(COLORS.aurora, 0.045)],
        [1, rgba(COLORS.aurora, 0)],
      ]),
      tip: createSprite([
        [0, rgba(COLORS.white, 0.92)],
        [0.14, rgba(COLORS.mint, 0.86)],
        [0.32, rgba(COLORS.aurora, 0.68)],
        [0.52, rgba(COLORS.neon, 0.34)],
        [0.76, rgba(COLORS.emerald, 0.1)],
        [1, rgba(COLORS.emerald, 0)],
      ]),
      white: createSprite([
        [0, rgba(COLORS.white, 0.9)],
        [0.22, rgba(COLORS.mint, 0.72)],
        [0.55, rgba(COLORS.aurora, 0.16)],
        [1, rgba(COLORS.aurora, 0)],
      ]),
      spark: createSprite([
        [0, rgba(COLORS.white, 0.86)],
        [0.18, rgba(COLORS.mint, 0.68)],
        [0.44, rgba(COLORS.aurora, 0.3)],
        [0.74, rgba(COLORS.emerald, 0.07)],
        [1, rgba(COLORS.emerald, 0)],
      ]),
    }

    const smokeSprites = [
      sprites.deepGreen,
      sprites.turquoise,
      sprites.emerald,
      sprites.aurora,
    ]
    const particles = []

    let viewWidth = 0
    let viewHeight = 0
    let frame = 0
    let running = false
    let lastTime = 0
    let hasPosition = false
    let activation = 0
    let smoothedSpeed = 0
    let headAngle = 0
    let angleReady = false
    let spawnAccumulator = 0
    let sparkAccumulator = 0

    const target = { x: 0, y: 0 }
    const head = { x: 0, y: 0 }

    const resize = () => {
      viewWidth = window.innerWidth
      viewHeight = window.innerHeight

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.floor(viewWidth * dpr))
      canvas.height = Math.max(1, Math.floor(viewHeight * dpr))
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      context.clearRect(0, 0, viewWidth, viewHeight)
    }

    const spawnParticle = (x, y, angle, speed) => {
      if (particles.length >= MAX_PARTICLES) {
        return
      }

      const cappedSpeed = Math.min(speed, 1600)
      const perpendicular = angle + Math.PI / 2
      const offset = (Math.random() - 0.5) * (4 + cappedSpeed * 0.006)
      const colorRoll = Math.random()
      const colorIndex =
        colorRoll < 0.18 ? 0 : colorRoll < 0.48 ? 1 : colorRoll < 0.78 ? 2 : 3
      const lifeSeconds =
        (0.32 + cappedSpeed * 0.0001) * (0.85 + Math.random() * 0.3)

      particles.push({
        x: x + Math.cos(perpendicular) * offset,
        y: y + Math.sin(perpendicular) * offset,
        vx:
          -Math.cos(angle) * (5 + cappedSpeed * 0.006) +
          (Math.random() - 0.5) * 11,
        vy:
          -Math.sin(angle) * (5 + cappedSpeed * 0.006) +
          (Math.random() - 0.5) * 11,
        life: 1,
        decay: 1 / Math.max(0.18, lifeSeconds),
        age: 0,
        size:
          (13.5 + cappedSpeed * 0.0065) * (0.8 + Math.random() * 0.45),
        stretch:
          1 + (cappedSpeed / 1200) * (0.4 + Math.random() * 0.6),
        angle: angle + (Math.random() - 0.5) * 0.26,
        spin: (Math.random() - 0.5) * 0.34,
        wobblePhase: Math.random() * Math.PI * 2,
        wobbleSpeed: 1.2 + Math.random() * 2.2,
        wobbleAmp: 3 + Math.random() * 8,
        alpha: 0.26 + Math.random() * 0.15,
        colorIndex,
        spark: false,
      })
    }

    const spawnSpark = (x, y, angle, speed) => {
      if (particles.length >= MAX_PARTICLES) {
        return
      }

      const cappedSpeed = Math.min(speed, 1600)
      const lifeSeconds = 0.28 + Math.random() * 0.24

      particles.push({
        x: x + (Math.random() - 0.5) * 26,
        y: y + (Math.random() - 0.5) * 26,
        vx: (Math.random() - 0.5) * 14,
        vy: (Math.random() - 0.5) * 14,
        life: 1,
        decay: 1 / lifeSeconds,
        age: 0,
        size: 1.8 + Math.random() * 3.2,
        stretch: 1 + cappedSpeed / 1400,
        angle,
        spin: 0,
        wobblePhase: 0,
        wobbleSpeed: 0,
        wobbleAmp: 0,
        alpha: 0.34 + Math.random() * 0.18,
        colorIndex: 0,
        spark: true,
      })
    }

    const drawParticle = (particle, particleScale, alphaScale = 1) => {
      const life = Math.max(0, particle.life)
      const alpha =
        Math.pow(life, particle.spark ? 2 : 1.35) *
        particle.alpha *
        alphaScale
      if (alpha <= 0.003) {
        return
      }

      const radius = particle.size * particleScale
      const stretch = particle.stretch * (1 + (1 - life) * 0.15)

      context.save()
      context.translate(particle.x, particle.y)
      context.rotate(particle.angle)
      context.scale(stretch, 1)
      context.globalAlpha = alpha
      context.drawImage(
        particle.spark ? sprites.spark : smokeSprites[particle.colorIndex],
        -radius,
        -radius,
        radius * 2,
        radius * 2,
      )
      context.restore()
    }

    const drawHead = () => {
      const alpha = Math.min(1, activation)
      if (alpha <= 0.01) {
        return
      }

      const speedFactor = Math.min(1, smoothedSpeed / 1600)
      const streak = 1 + speedFactor * 1.55
      const coreStretch = 1 + speedFactor * 0.28

      const drawLayer = (sprite, radius, layerAlpha, stretch) => {
        context.save()
        context.translate(head.x, head.y)
        context.rotate(headAngle)
        context.scale(stretch, 1)
        context.globalAlpha = alpha * layerAlpha
        context.drawImage(sprite, -radius, -radius, radius * 2, radius * 2)
        context.restore()
      }

      context.globalCompositeOperation = 'source-over'
      drawLayer(sprites.deepGreen, 54 + speedFactor * 18, 0.21, streak)
      drawLayer(sprites.turquoise, 35 + speedFactor * 14, 0.34, streak * 0.96)
      drawLayer(sprites.emerald, 24 + speedFactor * 11, 0.46, 1 + speedFactor * 1.9)
      drawLayer(sprites.tip, 15 + speedFactor * 4.5, 0.78, coreStretch)

      context.globalCompositeOperation = 'lighter'
      drawLayer(sprites.aurora, 25 + speedFactor * 10, 0.12, streak)
      drawLayer(sprites.emerald, 15.5 + speedFactor * 7, 0.16, 1 + speedFactor * 1.5)
      drawLayer(sprites.white, 5.5 + speedFactor * 2.2, 0.65, coreStretch)

      context.globalCompositeOperation = 'source-over'
      context.globalAlpha = 1
    }

    const draw = () => {
      context.clearRect(0, 0, viewWidth, viewHeight)

      context.globalCompositeOperation = 'source-over'
      for (const particle of particles) {
        if (particle.spark) {
          continue
        }

        drawParticle(particle, 1 + (1 - particle.life) * 0.7)
      }

      context.globalCompositeOperation = 'lighter'
      for (const particle of particles) {
        if (particle.spark) {
          continue
        }

        drawParticle(
          particle,
          (1 + (1 - particle.life) * 0.7) * 0.6,
          0.2,
        )
      }

      for (const particle of particles) {
        if (!particle.spark) {
          continue
        }

        drawParticle(particle, 1 + (1 - particle.life) * 0.2)
      }

      drawHead()
      context.globalCompositeOperation = 'source-over'
      context.globalAlpha = 1
    }

    const update = (dt) => {
      const previousX = head.x
      const previousY = head.y
      const follow = 1 - Math.exp(-dt * 34)

      head.x += (target.x - head.x) * follow
      head.y += (target.y - head.y) * follow

      const moveX = head.x - previousX
      const moveY = head.y - previousY
      const moveDistance = Math.hypot(moveX, moveY)
      const speed = moveDistance / Math.max(dt, 0.001)

      if (hasPosition && moveDistance > 0.12) {
        const angle = Math.atan2(moveY, moveX)

        if (!angleReady) {
          headAngle = angle
          angleReady = true
        } else {
          const difference = Math.atan2(
            Math.sin(angle - headAngle),
            Math.cos(angle - headAngle),
          )
          headAngle += difference * (1 - Math.exp(-dt * 16))
        }

        smoothedSpeed +=
          (speed - smoothedSpeed) * (1 - Math.exp(-dt * 10))
        activation = Math.min(1, activation + dt * 9)

        const spacing = 2.6 + Math.min(speed, 2000) * 0.003
        spawnAccumulator = Math.min(
          spawnAccumulator + moveDistance,
          spacing * 24,
        )

        const steps = Math.min(
          24,
          Math.floor(spawnAccumulator / spacing),
        )

        if (steps > 0) {
          spawnAccumulator -= steps * spacing

          for (let index = 1; index <= steps; index += 1) {
            const progress = index / steps
            spawnParticle(
              previousX + moveX * progress,
              previousY + moveY * progress,
              headAngle,
              speed,
            )
          }
        }
      } else {
        smoothedSpeed *= Math.exp(-dt * 5)
        activation *= Math.exp(-dt * 3.2)
      }

      sparkAccumulator += dt
      if (
        sparkAccumulator > 0.16 &&
        hasPosition &&
        activation > 0.15 &&
        smoothedSpeed > 90
      ) {
        sparkAccumulator = 0
        spawnSpark(head.x, head.y, headAngle, smoothedSpeed)
      }

      for (let index = particles.length - 1; index >= 0; index -= 1) {
        const particle = particles[index]
        particle.life -= particle.decay * dt

        if (particle.life <= 0) {
          particles[index] = particles[particles.length - 1]
          particles.pop()
          continue
        }

        particle.age += dt
        particle.x +=
          (particle.vx +
            Math.cos(particle.wobblePhase + particle.age * particle.wobbleSpeed) *
              particle.wobbleAmp) *
          dt
        particle.y +=
          (particle.vy +
            Math.sin(particle.wobblePhase + particle.age * particle.wobbleSpeed) *
              particle.wobbleAmp) *
          dt
        particle.angle += particle.spin * dt
      }
    }

    const animate = (now) => {
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60
      lastTime = now

      update(dt)
      draw()

      const targetDistance = Math.hypot(target.x - head.x, target.y - head.y)
      const alive =
        particles.length > 0 ||
        activation > 0.01 ||
        targetDistance > 0.2

      if (alive) {
        frame = requestAnimationFrame(animate)
      } else {
        running = false
        frame = 0
        context.clearRect(0, 0, viewWidth, viewHeight)
      }
    }

    const ensureLoop = () => {
      if (running) {
        return
      }

      running = true
      lastTime = performance.now()
      frame = requestAnimationFrame(animate)
    }

    const handlePointerMove = (event) => {
      if (event.pointerType === 'touch') {
        return
      }

      const x = event.clientX
      const y = event.clientY

      if (!hasPosition) {
        hasPosition = true
        target.x = x
        target.y = y
        head.x = x
        head.y = y
        activation = 1
        smoothedSpeed = 0
        spawnAccumulator = 0
        angleReady = false
        ensureLoop()
        return
      }

      const jump = Math.hypot(x - target.x, y - target.y)
      target.x = x
      target.y = y

      if (jump > 260) {
        head.x = x
        head.y = y
        spawnAccumulator = 0
        angleReady = false
      }

      ensureLoop()
    }

    const handlePointerOut = (event) => {
      if (event.relatedTarget) {
        return
      }

      hasPosition = false
      activation = 0
      angleReady = false
      ensureLoop()
    }

    const handleBlur = () => {
      hasPosition = false
      activation = 0
      angleReady = false
      ensureLoop()
    }

    const handleVisibility = () => {
      if (!document.hidden) {
        return
      }

      cancelAnimationFrame(frame)
      frame = 0
      running = false
      hasPosition = false
      activation = 0
      angleReady = false
      particles.length = 0
      context.clearRect(0, 0, viewWidth, viewHeight)
    }

    resize()

    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('pointerout', handlePointerOut)
    window.addEventListener('blur', handleBlur)
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerout', handlePointerOut)
      window.removeEventListener('blur', handleBlur)
      document.removeEventListener('visibilitychange', handleVisibility)
      particles.length = 0
    }
  }, [enabled])

  if (!enabled) {
    return null
  }

  return <canvas ref={canvasRef} className="cursor-trail-canvas" aria-hidden="true" />
}
