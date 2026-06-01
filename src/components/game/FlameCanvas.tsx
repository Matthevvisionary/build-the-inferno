import { useEffect, useRef } from 'react'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  seed: number
}

export function FlameCanvas({ intensityRef }: { intensityRef: React.RefObject<number> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const rafRef = useRef<number>(undefined)

  useEffect(() => {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const draw = () => {
      const iv = intensityRef.current ?? 0
      const w = canvas.width
      const h = canvas.height

      ctx.clearRect(0, 0, w, h)

      // Spawn new particles proportional to intensity
      if (iv > 0.01) {
        const spawnCount = Math.ceil(iv * 22)
        for (let i = 0; i < spawnCount; i++) {
          const spreadX = w * (0.2 + iv * 0.6)
          const originX = w * 0.5 + (Math.random() - 0.5) * spreadX
          particlesRef.current.push({
            x: originX,
            y: h + 10,
            vx: (Math.random() - 0.5) * (1.5 + iv * 4),
            vy: -(1.2 + iv * 5.5) * (0.4 + Math.random() * 0.6),
            life: 0,
            maxLife: 50 + iv * 150 + Math.random() * 60,
            size: (6 + iv * 55) * (0.3 + Math.random() * 0.7),
            seed: Math.random() * 100,
          })
        }
      }

      const next: Particle[] = []
      ctx.globalCompositeOperation = 'lighter'

      for (const p of particlesRef.current) {
        p.life++
        p.vx += Math.sin(p.life * 0.14 + p.seed) * 0.5 * (1 + (intensityRef.current ?? 0) * 1.5)
        p.vx *= 0.94
        p.x += p.vx
        p.y += p.vy
        p.size *= 0.976

        const t = p.life / p.maxLife
        if (t >= 1 || p.size < 1) continue
        next.push(p)

        let r: number, g: number, b: number, a: number

        if (t < 0.12) {
          // White-hot core
          r = 255; g = 245; b = 200; a = 0.9
        } else if (t < 0.35) {
          const tt = (t - 0.12) / 0.23
          r = 255; g = Math.round(245 - tt * 195); b = Math.round(200 - tt * 200); a = 0.78
        } else if (t < 0.65) {
          const tt = (t - 0.35) / 0.3
          r = 255; g = Math.round(50 - tt * 35); b = 0; a = 0.5 - tt * 0.15
        } else {
          const tt = (t - 0.65) / 0.35
          r = Math.round(230 - tt * 180); g = 15; b = 0; a = 0.25 * (1 - tt)
        }

        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size)
        grad.addColorStop(0, `rgba(${r},${g},${b},${a})`)
        grad.addColorStop(0.45, `rgba(${r},${g},${b},${a * 0.55})`)
        grad.addColorStop(1, `rgba(${r},${g},${b},0)`)

        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fill()
      }

      particlesRef.current = next
      rafRef.current = requestAnimationFrame(draw)
    }

    rafRef.current = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(rafRef.current!)
      window.removeEventListener('resize', resize)
    }
  }, [intensityRef])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-10"
    />
  )
}
