import { useMemo, useRef, useState } from 'react'
import { Plus, Minus, Maximize2 } from 'lucide-react'
import { LINES, STATIONS, LINE_ORDER } from '../data/metroData'

const VIEW = { w: 1030, h: 1340 }
const COMPACT_LABELS = new Set([
  'L1_PCMC', 'L1_SHIVAJI_NAGAR', 'MM_DISTRICT_COURT', 'L1_SWARGATE',
  'L2_RAMWADI', 'L3_MAAN', 'L3_HINJAWADI_PHASE_I',
])
const FIT_LABELS = new Set([
  'L1_PCMC', 'L1_SHIVAJI_NAGAR', 'MM_DISTRICT_COURT', 'L1_SWARGATE',
  'L2_VANAZ', 'L2_RAMWADI', 'L3_MAAN', 'L3_HINJAWADI_PHASE_I', 'L3_AUNDH',
])

// Stretch the hand-placed schematic vertically so the network fills a phone.
const project = (s) => ({
  ...s,
  x: 55 + (s.x - 60),
  y: 92 + (s.y - 60) * 1.55,
})
const MAP_STATIONS = STATIONS.map(project)
const MAP_BY_ID = Object.fromEntries(MAP_STATIONS.map((s) => [s.id, s]))

function toPath(points) {
  return points.map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join(' ')
}

function segment(lineId, fromId, toId) {
  const ids = LINE_ORDER[lineId]
  const a = ids.indexOf(fromId)
  const b = ids.indexOf(toId)
  if (a < 0 || b < 0) return []
  const lo = Math.min(a, b)
  const hi = Math.max(a, b)
  return ids.slice(lo, hi + 1).map((id) => MAP_BY_ID[id]).filter(Boolean)
}

function labelFor(s, showAll) {
  const dx = s.label === 'right' ? 16 : s.label === 'left' ? -16 : 0
  const dy = s.label === 'above' ? -18 : s.label === 'below' ? 27 : s.label === 'hub' ? -8 : 5
  const anchor = s.label === 'right' || s.label === 'hub' ? 'start' : s.label === 'left' ? 'end' : 'middle'
  const size = s.hub ? (showAll ? 26 : 30) : showAll ? 21 : 26
  return { x: s.x + dx, y: s.y + dy, anchor, size }
}

export default function NetworkMap({
  compact = false,
  filter = 'all',
  selectedId,
  onSelect,
  showRoute = true,
  showHere = true,
  labels = true,
  className = '',
}) {
  const [scale, setScale] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const drag = useRef(null)
  const moved = useRef(false)

  const pinkRoute = useMemo(() => toPath(segment('L3', 'L3_HINJAWADI_PHASE_I', 'MM_DISTRICT_COURT')), [])
  const purpleRoute = useMemo(() => toPath(segment('L1', 'MM_DISTRICT_COURT', 'L1_MAHATMA_PHULE_MANDAI')), [])
  const showAll = scale >= 1.7 || filter !== 'all'

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
  const clampPan = (p, s) => ({
    x: clamp(p.x, 0, VIEW.w - VIEW.w / s),
    y: clamp(p.y, 0, VIEW.h - VIEW.h / s),
  })

  const zoomBy = (dir) => {
    const next = clamp(scale * (dir > 0 ? 1.5 : 1 / 1.5), 1, 3.4)
    if (next === scale) return
    const cx = pan.x + VIEW.w / scale / 2
    const cy = pan.y + VIEW.h / scale / 2
    const w = VIEW.w / next
    const h = VIEW.h / next
    setScale(next)
    setPan(clampPan({ x: cx - w / 2, y: cy - h / 2 }, next))
  }

  const reset = () => {
    setScale(1)
    setPan({ x: 0, y: 0 })
  }

  const onPointerDown = (e) => {
    if (compact || scale <= 1) return
    drag.current = { x: e.clientX, y: e.clientY, pan }
    moved.current = false
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const onPointerMove = (e) => {
    if (!drag.current) return
    const rect = e.currentTarget.getBoundingClientRect()
    const dx = ((e.clientX - drag.current.x) / rect.width) * (VIEW.w / scale)
    const dy = ((e.clientY - drag.current.y) / rect.height) * (VIEW.h / scale)
    if (Math.abs(dx) + Math.abs(dy) > 4) moved.current = true
    setPan(clampPan({ x: drag.current.pan.x - dx, y: drag.current.pan.y - dy }, scale))
  }
  const onPointerUp = () => {
    drag.current = null
  }
  const onWheel = (e) => {
    if (compact) return
    e.preventDefault()
    zoomBy(e.deltaY > 0 ? -1 : 1)
  }

  const stations = MAP_STATIONS.filter((s) => filter === 'all' || s.lines.includes(filter))

  return (
    <div className={`relative h-full overflow-hidden ${className}`}>
      <svg
        viewBox={`${pan.x} ${pan.y} ${VIEW.w / scale} ${VIEW.h / scale}`}
        preserveAspectRatio={compact ? 'xMidYMid slice' : 'xMidYMid meet'}
        className={`h-full w-full select-none ${compact ? '' : scale > 1 ? 'cursor-grab active:cursor-grabbing' : ''}`}
        style={{ touchAction: compact ? 'auto' : 'none' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
        role={compact ? 'img' : 'application'}
        aria-label="Pune Metro network map"
      >
        <defs>
          <pattern id="map-dots" width="26" height="26" patternUnits="userSpaceOnUse">
            <circle cx="1.4" cy="1.4" r="1.4" fill="#4B1537" opacity="0.055" />
          </pattern>
          <filter id="station-shadow" x="-60%" y="-60%" width="220%" height="220%">
            <feDropShadow dx="0" dy="1.4" stdDeviation="2" floodColor="#4B1537" floodOpacity="0.22" />
          </filter>
        </defs>

        <rect x="0" y="0" width={VIEW.w} height={VIEW.h} fill="#FBF1DF" />
        <rect x="0" y="0" width={VIEW.w} height={VIEW.h} fill="url(#map-dots)" />

        {/* soft city blobs */}
        <g opacity="0.35">
          <ellipse cx="760" cy="400" rx="150" ry="130" fill="#E9F4EC" />
          <ellipse cx="200" cy="1060" rx="150" ry="120" fill="#F7E3EA" />
          <ellipse cx="780" cy="1130" rx="130" ry="90" fill="#E3F3F5" />
        </g>

        {/* lines */}
        {Object.values(LINES).map((line) => {
          const pts = LINE_ORDER[line.id].map((id) => MAP_BY_ID[id]).filter(Boolean)
          const dim = filter !== 'all' && filter !== line.id
          return (
            <g key={line.id} opacity={dim ? 0.14 : 1}>
              <path d={toPath(pts)} fill="none" stroke="#FBF1DF" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" />
              <path d={toPath(pts)} fill="none" stroke={line.color} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          )
        })}

        {/* highlighted demo route */}
        {showRoute && filter !== 'L2' && (
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={pinkRoute} stroke="#C9A227" strokeWidth="6" opacity="0.28" />
            <path d={purpleRoute} stroke="#C9A227" strokeWidth="6" opacity="0.28" />
            <path d={pinkRoute} stroke="#C9A227" strokeWidth="3.4" className="route-dash" />
            <path d={purpleRoute} stroke="#C9A227" strokeWidth="3.4" className="route-dash" />
          </g>
        )}

        {/* stations */}
        <g filter="url(#station-shadow)">
          {stations.map((s) => {
            const dim = filter !== 'all' && !s.lines.includes(filter)
            const isClosed = s.status === 'closed'
            const stroke = s.hub ? '#C9A227' : isClosed ? '#A08B76' : LINES[s.lines[0]].color
            const r = s.hub ? 14 : s.major ? 8.5 : 6.5
            const showLabel = labels && (compact ? COMPACT_LABELS.has(s.id) : showAll || FIT_LABELS.has(s.id))
            const lp = labelFor(s, showAll)
            const isSelected = selectedId === s.id
            return (
              <g key={s.id} opacity={dim ? 0.22 : 1}>
                {showLabel && (
                  <text
                    x={lp.x}
                    y={lp.y}
                    textAnchor={lp.anchor}
                    fontSize={compact ? 30 : lp.size}
                    fontWeight={s.hub || s.major ? 700 : 600}
                    fontFamily="'DM Sans', sans-serif"
                    fill={s.hub ? '#3D1030' : isClosed ? '#8A7660' : '#3B2430'}
                    stroke="#FBF1DF"
                    strokeWidth={compact ? 8 : 6}
                    paintOrder="stroke"
                    style={{ pointerEvents: 'none' }}
                  >
                    {s.name}
                    {!compact && showAll && isClosed ? ' · soon' : ''}
                  </text>
                )}
                {isSelected && <circle cx={s.x} cy={s.y} r={r + 9} fill="none" stroke="#C9A227" strokeWidth="3" />}
                {s.here && showHere && (
                  <>
                    <circle cx={s.x} cy={s.y} r="13" fill="#E91E63" opacity="0.4" className="pulse-ring" />
                    <circle cx={s.x} cy={s.y} r="11" fill="#E91E63" stroke="#FFF9EF" strokeWidth="3" />
                  </>
                )}
                <circle
                  cx={s.x}
                  cy={s.y}
                  r={r}
                  fill={s.hub ? '#FFF9EF' : isClosed ? '#EFE3D0' : '#FFF9EF'}
                  stroke={stroke}
                  strokeWidth={s.hub ? 4.5 : 3.6}
                  strokeDasharray={isClosed ? '3 3' : undefined}
                />
                {s.hub && <circle cx={s.x} cy={s.y} r="5" fill="#C9A227" />}
                {!s.hub && s.lines.length > 1 && <circle cx={s.x} cy={s.y} r="3" fill={stroke} />}
                {!compact && (
                  <circle
                    cx={s.x}
                    cy={s.y}
                    r="24"
                    fill="transparent"
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      if (!moved.current) onSelect?.(s)
                    }}
                  />
                )}
              </g>
            )
          })}
        </g>

        {/* map caption */}
        {!compact && (
          <text x="1000" y="1312" textAnchor="end" fontSize="17" fontFamily="'DM Sans', sans-serif" fill="#8A6E5E" opacity="0.75">
            Pune Metro · schematic
          </text>
        )}
      </svg>

      {!compact && (
        <div className="absolute right-2.5 top-2.5 z-10 flex flex-col gap-2">
          <button
            onClick={() => zoomBy(1)}
            aria-label="Zoom in"
            className="grid h-9 w-9 place-items-center rounded-xl border border-[#C9A227]/50 bg-[#FFF9EF] text-[#4B1537] shadow-sm active:scale-95"
          >
            <Plus size={17} />
          </button>
          <button
            onClick={() => zoomBy(-1)}
            aria-label="Zoom out"
            className="grid h-9 w-9 place-items-center rounded-xl border border-[#C9A227]/50 bg-[#FFF9EF] text-[#4B1537] shadow-sm active:scale-95"
          >
            <Minus size={17} />
          </button>
          <button
            onClick={reset}
            aria-label="Reset map"
            className="grid h-9 w-9 place-items-center rounded-xl border border-[#C9A227]/50 bg-[#FFF9EF] text-[#4B1537] shadow-sm active:scale-95"
          >
            <Maximize2 size={16} />
          </button>
        </div>
      )}
    </div>
  )
}
