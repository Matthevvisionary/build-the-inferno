import { useCallback, useEffect, useRef, useState } from 'react'
import { FlameCanvas } from '@/components/game/FlameCanvas'
import { BarbwireCorner } from '@/components/game/BarbwireCorner'

interface Circle {
  id: number
  x: number
  y: number
  spawnedAt: number
  hit: boolean
  miss: boolean
}

const CIRCLE_RADIUS = 58
const CIRCLE_LIFETIME = 3800
const SPAWN_INTERVAL = 1800
const MAX_ACTIVE = 2

let nextId = 0

const NOISE_BG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)' opacity='0.09'/%3E%3C/svg%3E")`

function CircleTarget({
  circle,
  onHit,
  onMiss,
}: {
  circle: Circle
  onHit: (id: number) => void
  onMiss: (id: number) => void
}) {
  const [age, setAge] = useState(0)
  const rafRef = useRef<number>(undefined)
  const startRef = useRef(performance.now())
  const missedRef = useRef(false)

  useEffect(() => {
    const tick = () => {
      const elapsed = performance.now() - startRef.current
      setAge(elapsed)
      if (elapsed >= CIRCLE_LIFETIME && !missedRef.current) {
        missedRef.current = true
        onMiss(circle.id)
        return
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current!)
  }, [circle.id, onMiss])

  if (circle.hit || circle.miss) return null

  const progress = Math.min(age / CIRCLE_LIFETIME, 1)
  const ringRadius = CIRCLE_RADIUS + 14
  const circumference = 2 * Math.PI * ringRadius
  const dashOffset = circumference * progress
  const pulse = 1 + Math.sin(age * 0.006) * 0.025

  return (
    <div
      className="absolute"
      style={{
        left: circle.x - (CIRCLE_RADIUS + 20),
        top: circle.y - (CIRCLE_RADIUS + 20),
        width: (CIRCLE_RADIUS + 20) * 2,
        height: (CIRCLE_RADIUS + 20) * 2,
        cursor: 'crosshair',
        zIndex: 20,
      }}
      onClick={() => onHit(circle.id)}
    >
      <svg
        width={(CIRCLE_RADIUS + 20) * 2}
        height={(CIRCLE_RADIUS + 20) * 2}
        style={{ overflow: 'visible', transform: `scale(${pulse})`, transformOrigin: 'center' }}
      >
        <defs>
          <radialGradient id={`cg${circle.id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.18)" />
            <stop offset="60%" stopColor="rgba(200,200,210,0.08)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </radialGradient>
        </defs>

        {/* Soft glow halo */}
        <circle
          cx={CIRCLE_RADIUS + 20}
          cy={CIRCLE_RADIUS + 20}
          r={CIRCLE_RADIUS + 9}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="14"
        />

        {/* Main circle */}
        <circle
          cx={CIRCLE_RADIUS + 20}
          cy={CIRCLE_RADIUS + 20}
          r={CIRCLE_RADIUS}
          fill={`url(#cg${circle.id})`}
          stroke="rgba(255,255,255,0.88)"
          strokeWidth="2.5"
        />

        {/* Inner ring */}
        <circle
          cx={CIRCLE_RADIUS + 20}
          cy={CIRCLE_RADIUS + 20}
          r={CIRCLE_RADIUS - 11}
          fill="none"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="1"
        />

        {/* Crosshair */}
        <line x1={CIRCLE_RADIUS + 10} y1={CIRCLE_RADIUS + 20} x2={CIRCLE_RADIUS + 30} y2={CIRCLE_RADIUS + 20} stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
        <line x1={CIRCLE_RADIUS + 20} y1={CIRCLE_RADIUS + 10} x2={CIRCLE_RADIUS + 20} y2={CIRCLE_RADIUS + 30} stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />

        {/* Countdown ring */}
        <circle
          cx={CIRCLE_RADIUS + 20}
          cy={CIRCLE_RADIUS + 20}
          r={ringRadius}
          fill="none"
          stroke={
            progress > 0.65
              ? 'rgba(255,60,0,0.95)'
              : progress > 0.35
              ? 'rgba(255,160,0,0.9)'
              : 'rgba(160,220,255,0.88)'
          }
          strokeWidth="3"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          transform={`rotate(-90, ${CIRCLE_RADIUS + 20}, ${CIRCLE_RADIUS + 20})`}
          style={{ transition: 'stroke 0.2s' }}
        />
      </svg>
    </div>
  )
}

function HitBurst({ x, y, id }: { x: number; y: number; id: number }) {
  return (
    <div className="absolute pointer-events-none z-40" style={{ left: x, top: y }}>
      <svg
        width="150"
        height="150"
        style={{ position: 'absolute', left: -75, top: -75, animation: 'burst 0.42s ease-out forwards' }}
      >
        <circle cx="75" cy="75" r="52" fill="none" stroke="rgba(255,200,80,0.88)" strokeWidth="3" />
        <circle cx="75" cy="75" r="32" fill="rgba(255,220,120,0.25)" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <line
            key={deg}
            x1={75 + Math.cos((deg * Math.PI) / 180) * 32}
            y1={75 + Math.sin((deg * Math.PI) / 180) * 32}
            x2={75 + Math.cos((deg * Math.PI) / 180) * 58}
            y2={75 + Math.sin((deg * Math.PI) / 180) * 58}
            stroke="rgba(255,160,30,0.85)"
            strokeWidth="2.2"
          />
        ))}
      </svg>
    </div>
  )
}

export default function Index() {
  const [circles, setCircles] = useState<Circle[]>([])
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>([])
  const [glowDisplay, setGlowDisplay] = useState(0)
  const intensityRef = useRef(0)
  const comboRef = useRef(0)
  const circlesRef = useRef<Circle[]>([])

  useEffect(() => {
    circlesRef.current = circles
  }, [circles])

  // Intensity decay at 10fps
  useEffect(() => {
    const iv = setInterval(() => {
      intensityRef.current = Math.max(0, intensityRef.current - 0.007)
      setGlowDisplay(intensityRef.current)
    }, 100)
    return () => clearInterval(iv)
  }, [])

  // Circle spawner
  useEffect(() => {
    const spawnCircle = () => {
      const active = circlesRef.current.filter((c) => !c.hit && !c.miss).length
      if (active >= MAX_ACTIVE) return
      const margin = 230
      const x = margin + Math.random() * (window.innerWidth - margin * 2)
      const y = margin * 0.7 + Math.random() * (window.innerHeight - margin * 1.5 - 60)
      setCircles((prev) => [
        ...prev.filter((c) => !c.hit && !c.miss),
        { id: nextId++, x, y, spawnedAt: Date.now(), hit: false, miss: false },
      ])
    }
    spawnCircle()
    const iv = setInterval(spawnCircle, SPAWN_INTERVAL)
    return () => clearInterval(iv)
  }, [])

  const handleHit = useCallback((id: number) => {
    const circle = circlesRef.current.find((c) => c.id === id)
    if (!circle || circle.hit || circle.miss) return

    setCircles((prev) => prev.map((c) => (c.id === id ? { ...c, hit: true } : c)))
    setBursts((prev) => [...prev, { id, x: circle.x, y: circle.y }])
    setTimeout(() => setBursts((prev) => prev.filter((b) => b.id !== id)), 450)

    comboRef.current += 1
    setCombo(comboRef.current)
    setScore((s) => s + 10 + comboRef.current * 2)
    intensityRef.current = Math.min(1, intensityRef.current + 0.11 + comboRef.current * 0.009)
  }, [])

  const handleMiss = useCallback((id: number) => {
    setCircles((prev) => prev.map((c) => (c.id === id ? { ...c, miss: true } : c)))
    comboRef.current = 0
    setCombo(0)
    intensityRef.current = Math.max(0, intensityRef.current - 0.07)
  }, [])

  const scoreColor =
    glowDisplay > 0.1
      ? `rgba(255,${Math.round(160 - glowDisplay * 100)},0,1)`
      : '#cccccc'
  const scoreGlow =
    glowDisplay > 0.1
      ? `0 0 ${8 + glowDisplay * 30}px rgba(255,80,0,${0.6 + glowDisplay * 0.4}), 0 0 ${glowDisplay * 60}px rgba(255,40,0,0.3)`
      : '0 0 8px rgba(255,255,255,0.12)'

  return (
    <div
      className="relative w-screen h-screen overflow-hidden select-none"
      style={{
        backgroundColor: '#060606',
        backgroundImage: NOISE_BG,
        backgroundRepeat: 'repeat',
        cursor: 'crosshair',
      }}
    >
      {/* Edge vignette */}
      <div
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 78% at 50% 50%, transparent 28%, rgba(0,0,0,0.65) 100%)',
        }}
      />

      {/* Scratch streaks */}
      <div
        className="absolute inset-0 pointer-events-none z-0 opacity-25"
        style={{
          backgroundImage:
            'repeating-linear-gradient(94deg, transparent, transparent 170px, rgba(255,255,255,0.012) 171px, rgba(255,255,255,0.012) 172px)',
        }}
      />

      {/* Flame canvas */}
      <FlameCanvas intensityRef={intensityRef} />

      {/* Inferno screen tint at high intensity */}
      {glowDisplay > 0.82 && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            zIndex: 15,
            background: `rgba(255,30,0,${(glowDisplay - 0.82) * 0.22})`,
          }}
        />
      )}

      {/* Barbwire corners */}
      <BarbwireCorner corner="tl" glowAmount={glowDisplay} />
      <BarbwireCorner corner="tr" glowAmount={glowDisplay} />
      <BarbwireCorner corner="bl" glowAmount={glowDisplay} />
      <BarbwireCorner corner="br" glowAmount={glowDisplay} />

      {/* Circles */}
      {circles.map((c) => (
        <CircleTarget key={c.id} circle={c} onHit={handleHit} onMiss={handleMiss} />
      ))}

      {/* Hit bursts */}
      {bursts.map((b) => (
        <HitBurst key={b.id} id={b.id} x={b.x} y={b.y} />
      ))}

      {/* Score HUD */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 z-50 pointer-events-none">
        <div
          className="text-5xl font-bold tracking-widest"
          style={{
            fontFamily: "'Metal Mania', cursive",
            color: scoreColor,
            textShadow: scoreGlow,
            transition: 'color 0.3s, text-shadow 0.3s',
          }}
        >
          {score.toString().padStart(6, '0')}
        </div>

        {combo >= 2 && (
          <div
            className="text-lg font-bold tracking-widest uppercase"
            style={{
              fontFamily: "'Metal Mania', cursive",
              color: 'rgba(255,140,0,0.95)',
              textShadow: '0 0 14px rgba(255,80,0,0.85)',
              animation: 'comboPop 0.2s ease-out',
            }}
          >
            {combo}× COMBO
          </div>
        )}
      </div>

      {/* Heat bar */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-50 pointer-events-none flex flex-col items-center gap-1.5">
        <div
          className="text-xs uppercase tracking-widest"
          style={{ fontFamily: "'Metal Mania', cursive", color: 'rgba(180,60,0,0.65)' }}
        >
          Heat
        </div>
        <div
          className="relative rounded-full overflow-hidden"
          style={{
            width: 200,
            height: 6,
            background: 'rgba(80,20,0,0.55)',
            border: '1px solid rgba(120,40,0,0.35)',
          }}
        >
          <div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{
              width: `${glowDisplay * 100}%`,
              background: `linear-gradient(90deg, #5a0000, #FF4500 60%, #FFD700)`,
              boxShadow: `0 0 ${6 + glowDisplay * 14}px rgba(255,80,0,0.8)`,
              transition: 'width 0.14s ease-out',
            }}
          />
        </div>
      </div>

      {/* Idle hint */}
      {glowDisplay < 0.04 && (
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-50 text-center"
          style={{ animation: 'fadeIn 0.6s ease-in' }}
        >
          <div
            style={{
              fontFamily: "'Metal Mania', cursive",
              color: 'rgba(180,180,180,0.35)',
              fontSize: '1.1rem',
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
            }}
          >
            Click the circles
          </div>
          <div
            style={{
              fontFamily: "'Metal Mania', cursive",
              color: 'rgba(130,130,130,0.25)',
              fontSize: '0.7rem',
              letterSpacing: '0.15em',
              marginTop: 6,
              textTransform: 'uppercase',
            }}
          >
            Build the inferno
          </div>
        </div>
      )}

      <style>{`
        @keyframes burst {
          0%   { transform: scale(0.15); opacity: 1; }
          55%  { transform: scale(1.05); opacity: 0.85; }
          100% { transform: scale(1.55); opacity: 0; }
        }
        @keyframes comboPop {
          0%   { transform: scale(1.45); }
          100% { transform: scale(1); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
      `}</style>
    </div>
  )
}
