interface BarbwireCornerProps {
  corner: 'tl' | 'tr' | 'bl' | 'br'
  glowAmount: number // 0–1
}

// Barb positions along horizontal wire
const BARBS_H = [18, 48, 78, 108, 138, 168]
// Barb positions along vertical wire
const BARBS_V = [18, 48, 78, 108, 138, 168]

function WireGroup({ color }: { color: string }) {
  return (
    <g>
      {/* Horizontal wire pair */}
      <path
        d="M0,22 C30,24 70,28 110,34 C150,40 185,46 210,50"
        stroke={color} strokeWidth="2.8" fill="none" strokeLinecap="round"
      />
      <path
        d="M0,38 C30,40 70,44 110,50 C150,56 185,62 210,66"
        stroke={color} strokeWidth="2.8" fill="none" strokeLinecap="round"
      />

      {/* Barbs on horizontal wires */}
      {BARBS_H.map((bx) => {
        const by = 29 + bx * 0.13
        return (
          <g key={`bh${bx}`} transform={`translate(${bx},${by})`}>
            <line x1="-7" y1="-7" x2="7" y2="7" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
            <line x1="-7" y1="7" x2="7" y2="-7" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
            <line x1="0" y1="-9" x2="0" y2="9" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          </g>
        )
      })}

      {/* Vertical wire pair */}
      <path
        d="M22,0 C24,30 28,70 34,110 C40,150 46,185 50,210"
        stroke={color} strokeWidth="2.8" fill="none" strokeLinecap="round"
      />
      <path
        d="M38,0 C40,30 44,70 50,110 C56,150 62,185 66,210"
        stroke={color} strokeWidth="2.8" fill="none" strokeLinecap="round"
      />

      {/* Barbs on vertical wires */}
      {BARBS_V.map((by) => {
        const bx = 29 + by * 0.13
        return (
          <g key={`bv${by}`} transform={`translate(${bx},${by})`}>
            <line x1="-7" y1="-7" x2="7" y2="7" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
            <line x1="-7" y1="7" x2="7" y2="-7" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
            <line x1="-9" y1="0" x2="9" y2="0" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          </g>
        )
      })}

      {/* Corner post */}
      <rect x="2" y="2" width="14" height="14" rx="2" fill="none" stroke={color} strokeWidth="3" />
      <rect x="5" y="5" width="8" height="8" rx="1" fill={color} opacity="0.6" />
    </g>
  )
}

const cornerStyles: Record<string, React.CSSProperties> = {
  tl: { top: 0, left: 0 },
  tr: { top: 0, right: 0, transform: 'scaleX(-1)' },
  bl: { bottom: 0, left: 0, transform: 'scaleY(-1)' },
  br: { bottom: 0, right: 0, transform: 'scale(-1,-1)' },
}

export function BarbwireCorner({ corner, glowAmount }: BarbwireCornerProps) {
  const g = Math.max(0, Math.min(1, glowAmount))

  const wireColor = g > 0.05
    ? `rgb(${Math.round(100 + g * 140)}, ${Math.round(30 + g * 65)}, ${Math.round(g * 10)})`
    : '#3a3a3a'

  const filterVal = g > 0.03
    ? `drop-shadow(0 0 ${3 + g * 18}px rgba(255,100,0,${0.35 + g * 0.65})) drop-shadow(0 0 ${g * 8}px rgba(255,40,0,${g * 0.5}))`
    : 'none'

  return (
    <svg
      width="210"
      height="210"
      viewBox="0 0 210 210"
      className="absolute z-30 pointer-events-none"
      style={{
        ...cornerStyles[corner],
        filter: filterVal,
        transition: 'filter 0.4s ease, color 0.4s ease',
      }}
    >
      <WireGroup color={wireColor} />
    </svg>
  )
}
