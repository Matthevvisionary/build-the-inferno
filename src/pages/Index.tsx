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
const MENU_ITEMS = ['Placeholder 1', 'Placeholder 2', 'Placeholder 3', 'Placeholder 4', 'Placeholder 5']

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
  const startRef = useRef(0)
  const missedRef = useRef(false)

  useEffect(() => {
    startRef.current = performance.now()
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

function HitBurst({ x, y }: { x: number; y: number }) {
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
  const [menuOpen, setMenuOpen] = useState(false)
  const [selectedMenuIndex, setSelectedMenuIndex] = useState(0)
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
      if (menuOpen) return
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
  }, [menuOpen])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'm') {
        event.preventDefault()
        setMenuOpen((open) => !open)
        return
      }

      if (!menuOpen) return

      if (event.key === 'Escape') {
        event.preventDefault()
        setMenuOpen(false)
        return
      }

      if (event.key === 'ArrowDown' || event.key === 's' || event.key === 'S') {
        event.preventDefault()
        setSelectedMenuIndex((index) => (index + 1) % MENU_ITEMS.length)
      }

      if (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W') {
        event.preventDefault()
        setSelectedMenuIndex((index) => (index - 1 + MENU_ITEMS.length) % MENU_ITEMS.length)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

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
        <HitBurst key={b.id} x={b.x} y={b.y} />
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

      {menuOpen && (
        <div className="absolute inset-0 z-[80] flex items-center justify-center px-6" style={{ cursor: 'default' }}>
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 58% 46% at 50% 48%, rgba(10,10,10,0.52) 0%, rgba(0,0,0,0.72) 55%, rgba(0,0,0,0.86) 100%)',
              backdropFilter: 'brightness(0.38) saturate(0.8)',
            }}
          />

          <div className="relative z-10 flex w-full max-w-[620px] flex-col items-center gap-3">
            <div
              className="mb-2 text-center text-4xl uppercase sm:text-5xl"
              style={{
                fontFamily: "'Metal Mania', cursive",
                color: 'rgba(226,226,226,0.95)',
                textShadow:
                  '0 2px 0 rgba(0,0,0,0.95), 0 0 18px rgba(255,120,20,0.35), 0 0 2px rgba(255,255,255,0.9)',
                letterSpacing: '0.08em',
              }}
            >
              Menu
            </div>

            {MENU_ITEMS.map((item, index) => {
              const selected = selectedMenuIndex === index

              return (
                <div
                  key={item}
                  className={`inferno-menu-item-wrap ${selected ? 'inferno-menu-item-wrap--selected' : ''}`}
                >
                  <button
                    type="button"
                    className={`inferno-menu-item ${selected ? 'inferno-menu-item--selected' : ''}`}
                    onMouseEnter={() => setSelectedMenuIndex(index)}
                    onClick={() => setSelectedMenuIndex(index)}
                    aria-current={selected ? 'true' : undefined}
                  >
                    <span className="inferno-menu-item__trim" />
                    <span className="inferno-menu-item__label">{item}</span>
                    <span className="inferno-menu-item__shine" />
                  </button>
                </div>
              )
            })}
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
        @keyframes infernoGlow {
          0%, 100% {
            opacity: 0.86;
            transform: translateX(10px) scale(1.04, 1.06);
            filter: blur(24px);
          }
          50% {
            opacity: 1;
            transform: translateX(10px) scale(1.1, 1.16);
            filter: blur(34px);
          }
        }
        .inferno-menu-item-wrap {
          position: relative;
          width: min(100%, 520px);
          isolation: isolate;
        }
        .inferno-menu-item-wrap::before {
          content: '';
          position: absolute;
          inset: -30px -70px;
          z-index: 0;
          border-radius: 999px;
          background:
            radial-gradient(ellipse 54% 28% at 50% 50%, rgba(255,205,72,0.52) 0%, rgba(255,82,0,0.74) 34%, rgba(226,18,0,0.54) 62%, rgba(116,0,0,0.28) 78%, transparent 100%);
          opacity: 0;
          pointer-events: none;
        }
        .inferno-menu-item-wrap--selected::before {
          animation: infernoGlow 1.35s ease-in-out infinite;
        }
        .inferno-menu-item {
          position: relative;
          z-index: 2;
          width: 100%;
          min-height: 58px;
          padding: 0 70px;
          border: 0;
          color: rgba(18, 18, 18, 0.98);
          clip-path: polygon(6% 0, 94% 0, 100% 50%, 94% 100%, 6% 100%, 0 50%);
          background:
            linear-gradient(180deg, rgba(255,255,255,0.65) 0%, rgba(146,150,154,0.9) 18%, rgba(57,59,62,0.96) 47%, rgba(210,214,216,0.95) 54%, rgba(88,90,94,0.98) 76%, rgba(226,229,230,0.9) 100%);
          box-shadow:
            inset 0 2px 1px rgba(255,255,255,0.86),
            inset 0 -3px 5px rgba(0,0,0,0.62),
            0 10px 20px rgba(0,0,0,0.45);
          font-family: 'Metal Mania', cursive;
          font-size: clamp(1.28rem, 3.2vw, 2.05rem);
          letter-spacing: 0.06em;
          text-transform: uppercase;
          text-shadow:
            0 1px 0 rgba(255,255,255,0.58),
            0 -1px 0 rgba(0,0,0,0.82);
          transition: transform 0.16s ease, filter 0.16s ease, box-shadow 0.16s ease;
        }
        .inferno-menu-item::before {
          content: '';
          position: absolute;
          inset: 4px 8px;
          clip-path: polygon(5.2% 0, 94.8% 0, 100% 50%, 94.8% 100%, 5.2% 100%, 0 50%);
          background:
            linear-gradient(90deg, rgba(0,0,0,0.38), transparent 18%, transparent 82%, rgba(0,0,0,0.38)),
            repeating-linear-gradient(100deg, rgba(255,255,255,0.2) 0 1px, transparent 1px 16px);
          opacity: 0.72;
          pointer-events: none;
        }
        .inferno-menu-item::after {
          content: '';
          position: absolute;
          inset: 0;
          clip-path: polygon(6% 0, 94% 0, 100% 50%, 94% 100%, 6% 100%, 0 50%);
          border: 2px solid rgba(245,248,250,0.42);
          box-shadow: inset 0 0 0 1px rgba(0,0,0,0.7);
          pointer-events: none;
        }
        .inferno-menu-item:hover,
        .inferno-menu-item--selected {
          transform: translateX(10px) scale(1.035);
          color: rgba(255, 244, 214, 0.98);
          background:
            linear-gradient(180deg, rgba(255,206,102,0.98) 0%, rgba(255,95,0,0.98) 18%, rgba(190,25,0,0.98) 48%, rgba(255,168,26,0.98) 55%, rgba(242,48,0,0.98) 77%, rgba(255,104,0,0.96) 100%);
          box-shadow:
            inset 0 2px 1px rgba(255,255,255,0.8),
            inset 0 -3px 8px rgba(72,10,0,0.72),
            0 12px 28px rgba(0,0,0,0.58);
        }
        .inferno-menu-item:hover::before,
        .inferno-menu-item--selected::before {
          background:
            linear-gradient(90deg, rgba(110,20,0,0.5), transparent 16%, transparent 84%, rgba(110,20,0,0.5)),
            repeating-linear-gradient(100deg, rgba(255,235,160,0.2) 0 1px, transparent 1px 14px);
          opacity: 0.74;
        }
        .inferno-menu-item:hover::after,
        .inferno-menu-item--selected::after {
          border-color: rgba(255,231,129,0.96);
          box-shadow:
            inset 0 0 0 1px rgba(96,18,0,0.72),
            inset 0 0 8px rgba(255,62,0,0.86),
            0 0 4px rgba(255,246,178,0.98),
            0 0 10px rgba(255,84,0,0.98),
            0 0 24px rgba(255,28,0,0.9),
            0 0 44px rgba(190,0,0,0.66);
        }
        .inferno-menu-item:hover .inferno-menu-item__label,
        .inferno-menu-item--selected .inferno-menu-item__label {
          text-shadow:
            0 1px 0 rgba(90,18,0,0.95),
            0 -1px 0 rgba(255,255,255,0.36),
            0 0 4px rgba(255,246,198,0.92),
            0 0 10px rgba(255,112,0,0.95),
            0 0 20px rgba(255,38,0,0.78);
        }
        .inferno-menu-item__trim {
          position: absolute;
          inset: 8px 18px;
          clip-path: polygon(5.5% 0, 94.5% 0, 100% 50%, 94.5% 100%, 5.5% 100%, 0 50%);
          border-top: 1px solid rgba(255,255,255,0.55);
          border-bottom: 1px solid rgba(0,0,0,0.72);
          pointer-events: none;
        }
        .inferno-menu-item__label {
          position: relative;
          z-index: 2;
        }
        .inferno-menu-item__shine {
          position: absolute;
          inset: 0;
          background:
            linear-gradient(100deg, transparent 0%, rgba(255,255,255,0.36) 38%, transparent 48%),
            radial-gradient(circle at 86% 48%, rgba(255,255,255,0.45), transparent 12%);
          mix-blend-mode: screen;
          opacity: 0.42;
          pointer-events: none;
        }
        .inferno-menu-item:hover .inferno-menu-item__shine,
        .inferno-menu-item--selected .inferno-menu-item__shine {
          background:
            linear-gradient(100deg, transparent 0%, rgba(255,255,230,0.34) 34%, rgba(255,238,160,0.2) 43%, transparent 55%),
            radial-gradient(circle at 86% 48%, rgba(255,240,160,0.8), transparent 13%);
          opacity: 0.48;
        }
        @media (max-width: 520px) {
          .inferno-menu-item {
            min-height: 52px;
            padding: 0 42px;
          }
        }
      `}</style>
    </div>
  )
}
