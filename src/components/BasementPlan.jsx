import { useEffect, useMemo, useRef, useState } from 'react'
import { Minus, Plus, LocateFixed } from 'lucide-react'
import { BASEMENT } from '../data/districtCourtFloors'
import { useLanguage } from '../i18n/LanguageContext'

function Glyph({ kind, color = '#4B1537' }) {
  const common = { fill: 'none', stroke: color, strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round' }
  if (kind === 'lift') return <g {...common}><path d="M-4.5 -2.5 L0 -8 L4.5 -2.5M-4.5 2.5 L0 8 L4.5 2.5" /></g>
  if (kind === 'escalator') return <g {...common}><path d="M-7 6 L-3 2 L2 2 L7 -4" /><path d="M-7 2 L-7 6 L-3 6" /></g>
  if (kind === 'stairs') return <g {...common}><path d="M-7 6 H-3 V3 H1 V0 H5 V-3 H8" /></g>
  if (kind === 'call') return <g {...common}><path d="M-4 -6 c-2 2 -1 6 1 8 2 2 6 3 8 1l1-2-3-2-2 1c-1-1-2-2-3-3l1-2-2-3z" /></g>
  if (kind === 'medical') return <g {...common}><path d="M-2.5 -7 H2.5 V-2.5 H7 V2.5 H2.5 V7 H-2.5 V2.5 H-7 V-2.5 H-2.5Z" /></g>
  if (kind === 'exit') return <g {...common}><path d="M-6 -7 H1 V7 H-6Z" /><path d="M1 0 H7 M4 -3 L7 0 L4 3" /></g>
  return null
}

const TOP_ROOMS = [
  [58, 150], [162, 268], [280, 398], [410, 540], [552, 690],
  [702, 838], [850, 986], [1000, 1138], [1150, 1288], [1300, 1440], [1452, 1538],
]
const BOTTOM_ROOMS = [
  [58, 190], [202, 344], [356, 500], [512, 654], [666, 808],
  [820, 960], [972, 1114], [1126, 1268], [1280, 1422], [1434, 1538],
]

export default function BasementPlan({
  route,
  stepIndex = 0,
  stepFree = false,
  showExits = false,
  onNodeClick,
  direction = 'Swargate',
  className = '',
}) {
  const { t } = useLanguage()
  const wrapRef = useRef(null)
  const [zoom, setZoom] = useState(1.02)
  const [mini, setMini] = useState({ left: 0, width: 1, total: 1 })

  const view = BASEMENT.viewBox
  const steps = route?.steps || []
  const step = steps[Math.min(stepIndex, Math.max(0, steps.length - 1))]
  const markerIndex = step?.marker ?? 0
  const marker = route?.path?.[Math.min(markerIndex, Math.max(0, (route?.path?.length || 1) - 1))] || route?.current
  const dest = route?.dest
  const facilities = BASEMENT.nodes.filter((n) => ['lift', 'escalator', 'stairs'].includes(n.kind))
  const calls = BASEMENT.nodes.filter((n) => n.kind === 'call' || n.kind === 'medical')
  const exits = BASEMENT.nodes.filter((n) => n.kind === 'exit')
  const boards = BASEMENT.nodes.filter((n) => n.kind === 'board')
  const scale = (1500 * zoom) / view.w

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const pts = route?.path || []
    const xs = pts.map((p) => p.x)
    const focusX = xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : route?.current?.x
    if (!focusX) return
    el.scrollTo({ left: Math.max(0, focusX * scale - el.clientWidth / 2), top: 0, behavior: 'smooth' })
  }, [route?.path, route?.current?.x, scale])

  const onScroll = () => {
    const el = wrapRef.current
    if (!el) return
    setMini({ left: el.scrollLeft, width: el.clientWidth, total: el.scrollWidth || 1 })
  }
  const jumpMini = (e) => {
    const el = wrapRef.current
    if (!el) return
    const r = e.currentTarget.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
    el.scrollTo({ left: ratio * (el.scrollWidth - el.clientWidth), behavior: 'smooth' })
  }
  const miniWindow = useMemo(() => {
    const total = mini.total || 1
    return { left: (mini.left / total) * 100, width: Math.max(8, (mini.width / total) * 100) }
  }, [mini])

  const label = (n) => {
    if (!n) return ''
    if (n.kind === 'lift') return `${t('Lift')} ${n.code}`
    if (n.kind === 'escalator') return `${t('Escalator')} ${n.code}`
    if (n.kind === 'stairs') return `${t('Stairs')} ${n.code}`
    if (n.kind === 'call') return t('Staff call point')
    if (n.kind === 'medical') return t('Medical point')
    if (n.kind === 'exit') return `${t('Emergency exit')} ${n.code}`
    if (n.kind === 'board') return t('Board towards {direction}', { direction: n.direction || direction })
    return n.label || n.id
  }

  return (
    <div className={`relative overflow-hidden rounded-[20px] border border-[#C9A227]/45 bg-[#F3EAD9] ${className}`}>
      <div className="relative h-2 w-full cursor-pointer bg-[#E4D4BD]" onClick={jumpMini} title={t('Tap to jump')}>
        <div className="absolute inset-y-0 rounded-full bg-[#2F80ED]/25" style={{ left: `${miniWindow.left}%`, width: `${miniWindow.width}%` }} />
        <div className="absolute inset-y-0 w-[2px] bg-[#2F80ED]" style={{ left: `${((marker?.x || 0) / view.w) * 100}%` }} />
      </div>

      <div ref={wrapRef} onScroll={onScroll} className="no-scrollbar h-[370px] overflow-auto">
        <svg
          viewBox={`0 0 ${view.w} ${view.h}`}
          style={{ width: `${1500 * zoom}px`, height: 'auto', display: 'block' }}
          role="img"
          aria-label={t('Basement plan')}
        >
          <defs>
            <pattern id="ug-dots" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="1.2" cy="1.2" r="1.1" fill="#6B3F2A" opacity="0.06" />
            </pattern>
            <linearGradient id="ug-slab" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#E9F6F2" />
              <stop offset="1" stopColor="#D8ECE6" />
            </linearGradient>
            <filter id="ug-shadow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#4B1537" floodOpacity="0.16" />
            </filter>
            <filter id="ug-route-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#2F80ED" floodOpacity="0.35" />
            </filter>
          </defs>

          <rect width={view.w} height={view.h} fill="#F3EAD9" />
          <rect width={view.w} height={view.h} fill="url(#ug-dots)" />

          <rect width={view.w} height={view.h} fill="#F3EAD9" />
          <rect width={view.w} height={view.h} fill="url(#ug-dots)" />

          {/* outer floor + walls */}
          <rect x="28" y="34" width="1544" height="344" rx="12" fill="#F8F0E3" stroke="#7A4A35" strokeWidth="6" />
          <rect x="38" y="44" width="1524" height="324" rx="8" fill="none" stroke="#B58D70" strokeWidth="1.2" opacity="0.55" />

          {/* architectural rooms with internal partitions */}
          {TOP_ROOMS.map(([x1, x2]) => {
            const w = x2 - x1
            const mid = x1 + w * 0.58
            return (
              <g key={`t${x1}`}>
                <rect x={x1} y="52" width={w} height="68" fill="#F1E3D0" stroke="#8A5A44" strokeWidth="3.2" />
                <line x1={mid} y1="52" x2={mid} y2="102" stroke="#8A5A44" strokeWidth="2" />
                <line x1={mid - 7} y1="102" x2={mid + 7} y2="102" stroke="#F8F0E3" strokeWidth="3" />
                <rect x={x1 + 10} y="60" width={Math.max(14, w * 0.16)} height="18" rx="2" fill="#E4D2BC" stroke="#B58D70" strokeWidth="1" />
                <line x1={x1 + w / 2 - 9} y1="119" x2={x1 + w / 2 + 9} y2="119" stroke="#F8F0E3" strokeWidth="5" />
              </g>
            )
          })}
          {BOTTOM_ROOMS.map(([x1, x2]) => {
            const w = x2 - x1
            const mid = x1 + w * 0.45
            return (
              <g key={`b${x1}`}>
                <rect x={x1} y="300" width={w} height="62" fill="#F1E3D0" stroke="#8A5A44" strokeWidth="3.2" />
                <line x1={mid} y1="312" x2={mid} y2="362" stroke="#8A5A44" strokeWidth="2" />
                <rect x={x1 + 10} y="340" width={Math.max(14, w * 0.16)} height="16" rx="2" fill="#E4D2BC" stroke="#B58D70" strokeWidth="1" />
                <line x1={x1 + w / 2 - 9} y1="301" x2={x1 + w / 2 + 9} y2="301" stroke="#F8F0E3" strokeWidth="5" />
              </g>
            )
          })}

          {/* end rooms */}
          <rect x="46" y="128" width="86" height="136" fill="#F1E3D0" stroke="#8A5A44" strokeWidth="3.4" />
          <path d="M88 128 V150 M88 242 V264" stroke="#F8F0E3" strokeWidth="5" />
          <rect x="1468" y="128" width="84" height="136" fill="#F1E3D0" stroke="#8A5A44" strokeWidth="3.4" />
          <path d="M1510 128 V150 M1510 242 V264" stroke="#F8F0E3" strokeWidth="5" />

          {/* tracks */}
          <line x1="60" y1="132" x2="1540" y2="132" stroke="#7B1FA2" strokeWidth="4.5" opacity="0.35" />
          <line x1="60" y1="268" x2="1540" y2="268" stroke="#7B1FA2" strokeWidth="4.5" opacity="0.35" />
          <line x1="60" y1="132" x2="1540" y2="132" stroke="#7B1FA2" strokeWidth="1.2" strokeDasharray="14 9" opacity="0.65" />
          <line x1="60" y1="268" x2="1540" y2="268" stroke="#7B1FA2" strokeWidth="1.2" strokeDasharray="14 9" opacity="0.65" />
          <text x="64" y="124" fontSize="9.5" fontWeight="700" fill="#7B1FA2" opacity="0.8" fontFamily="'DM Sans', sans-serif">{t('Towards PCMC')}</text>
          <text x="64" y="284" fontSize="9.5" fontWeight="700" fill="#7B1FA2" opacity="0.8" fontFamily="'DM Sans', sans-serif">{t('Towards Swargate')}</text>

          {/* train rakes, as on the station board */}
          <g>
            <rect x="220" y="118" width="500" height="28" rx="12" fill="#2F6B65" stroke="#7B1FA2" strokeWidth="2.2" />
            {[250, 300, 350, 400, 450, 500, 550, 600, 650].map((x) => (
              <rect key={`tw${x}`} x={x} y="125" width="32" height="13" rx="2" fill="#3F8A80" opacity="0.8" />
            ))}
            <rect x="900" y="254" width="500" height="28" rx="12" fill="#2F6B65" stroke="#7B1FA2" strokeWidth="2.2" />
            {[930, 980, 1030, 1080, 1130, 1180, 1230, 1280, 1330].map((x) => (
              <rect key={`bw${x}`} x={x} y="261" width="32" height="13" rx="2" fill="#3F8A80" opacity="0.8" />
            ))}
          </g>

          {/* platform slabs */}
          <rect x="150" y="144" width="600" height="112" rx="13" fill="url(#ug-slab)" stroke="#7B1FA2" strokeWidth="2.6" filter="url(#ug-shadow)" />
          <rect x="850" y="144" width="600" height="112" rx="13" fill="url(#ug-slab)" stroke="#7B1FA2" strokeWidth="2.6" filter="url(#ug-shadow)" />
          <rect x="160" y="154" width="580" height="92" rx="9" fill="none" stroke="#7B1FA2" strokeWidth="1" opacity="0.35" />
          <rect x="860" y="154" width="580" height="92" rx="9" fill="none" stroke="#7B1FA2" strokeWidth="1" opacity="0.35" />
          <text x="168" y="166" fontSize="9" fontWeight="800" fill="#7B1FA2" opacity="0.7" letterSpacing="0.1em">PLATFORM 1</text>
          <text x="868" y="166" fontSize="9" fontWeight="800" fill="#7B1FA2" opacity="0.7" letterSpacing="0.1em">PLATFORM 2</text>
          <rect x="750" y="184" width="100" height="32" rx="8" fill="#F8F0E3" stroke="#B58D70" strokeWidth="1.2" strokeDasharray="4 4" />

          {/* facility rooms */}
          {facilities.map((n) => {
            const active = route?.current?.id === n.id
            const isDest = dest?.id === n.id
            const dim = stepFree && !n.stepFree
            const color = n.kind === 'lift' ? '#0F766E' : n.kind === 'escalator' ? '#7B1FA2' : '#8A5A44'
            const doorY = n.side === 'top' ? n.y + 15 : n.y - 15
            return (
              <g key={n.id} opacity={dim ? 0.3 : 1} onClick={() => onNodeClick?.(n)} style={{ cursor: 'pointer' }}>
                <rect x={n.x - 32} y={n.y - 15} width="64" height="30" rx="4" fill={active ? '#EAF2FF' : '#FFF9EF'} stroke={active ? '#2F80ED' : '#8A5A44'} strokeWidth={active ? 3 : 2.6} filter="url(#ug-shadow)" />
                <line x1={n.x - 9} y1={doorY} x2={n.x + 9} y2={doorY} stroke="#F8F0E3" strokeWidth="4" />
                <g transform={`translate(${n.x - 15} ${n.y + 1})`}>
                  <Glyph kind={n.kind} color={color} />
                </g>
                <text x={n.x + 13} y={n.y + 4} textAnchor="middle" fontSize="10" fontWeight="800" fill={active ? '#2F80ED' : color} fontFamily="'DM Sans', sans-serif">
                  {n.code}
                </text>
                {isDest && <rect x={n.x - 36} y={n.y - 19} width="72" height="38" rx="7" fill="none" stroke="#C9A227" strokeWidth="2.2" strokeDasharray="4 4" />}
              </g>
            )
          })}

          {/* call / medical points */}
          {calls.map((n) => {
            const isDest = dest?.id === n.id
            const color = n.kind === 'medical' ? '#B0124B' : '#0E7490'
            return (
              <g key={n.id} onClick={() => onNodeClick?.(n)} style={{ cursor: 'pointer' }}>
                <circle cx={n.x} cy={n.y} r="12" fill="#FFF9EF" stroke={isDest ? '#C9A227' : color} strokeWidth="2" filter="url(#ug-shadow)" />
                <g transform={`translate(${n.x} ${n.y})`}><Glyph kind={n.kind} color={color} /></g>
                {isDest && <circle cx={n.x} cy={n.y} r="18" fill="none" stroke="#C9A227" strokeWidth="2" strokeDasharray="3 4" />}
              </g>
            )
          })}

          {/* emergency exits */}
          {exits.map((n) => {
            const visible = showExits || route?.mode === 'emergency' || dest?.id === n.id
            if (!visible) return null
            const isDest = dest?.id === n.id
            return (
              <g key={n.id} onClick={() => onNodeClick?.(n)} style={{ cursor: 'pointer' }}>
                <rect x={n.x - 17} y={n.y - 12} width="34" height="24" rx="4" fill="#B0124B" stroke={isDest ? '#C9A227' : '#7A0E33'} strokeWidth={isDest ? 2.5 : 1.5} filter="url(#ug-shadow)" />
                <g transform={`translate(${n.x} ${n.y})`}><Glyph kind="exit" color="#FFF9EF" /></g>
                <text x={n.x} y={n.y + 25} textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#B0124B">EXIT {n.code}</text>
                {isDest && <circle cx={n.x} cy={n.y} r="23" fill="none" stroke="#C9A227" strokeWidth="2" strokeDasharray="3 4" />}
              </g>
            )
          })}

          {/* blue route polyline, referral style */}
          {route?.path?.length > 1 && (
            <g fill="none" strokeLinecap="round" strokeLinejoin="round" filter="url(#ug-route-glow)">
              <polyline points={route.path.map((p) => `${p.x},${p.y}`).join(' ')} stroke="#FFFFFF" strokeWidth="13" opacity="0.95" />
              <polyline points={route.path.map((p) => `${p.x},${p.y}`).join(' ')} stroke="#2F80ED" strokeWidth="6" />
            </g>
          )}

          {/* board markers */}
          {boards.map((n) => {
            const isDest = dest?.id === n.id
            return (
              <g key={n.id} onClick={() => onNodeClick?.(n)} style={{ cursor: 'pointer' }}>
                <circle cx={n.x} cy={n.y} r="11" fill="#FFF9EF" stroke={isDest ? '#D7263D' : '#C9A227'} strokeWidth="2.5" />
                <path d={`M${n.x - 2.5} ${n.y + 3} V${n.y - 6} H${n.x + 6}`} fill="none" stroke={isDest ? '#D7263D' : '#C9A227'} strokeWidth="2" strokeLinecap="round" />
              </g>
            )
          })}

          {/* destination red pin */}
          {dest && (
            <g transform={`translate(${dest.x} ${dest.y})`} filter="url(#ug-shadow)">
              <path d="M0 2 C-10 -9 -13 -14 -13 -20 A13 13 0 1 1 13 -20 C13 -14 10 -9 0 2Z" fill="#D7263D" stroke="#FFF9EF" strokeWidth="2.4" />
              <circle cx="0" cy="-20" r="4.6" fill="#FFF9EF" />
              <g transform="translate(16 -34)">
                <rect width="146" height="20" rx="6" fill="#FFF9EF" stroke="#E0C9AA" strokeWidth="1" />
                <text x="8" y="13.5" fontSize="9.5" fontWeight="700" fill="#5B2E1E">{label(dest)}</text>
              </g>
            </g>
          )}

          {/* current blue dot */}
          {marker && (
            <g transform={`translate(${marker.x} ${marker.y})`} filter="url(#ug-shadow)">
              <circle r="16" fill="#2F80ED" opacity="0.22" className="pulse-ring" />
              <circle r="9" fill="#2F80ED" stroke="#FFF9EF" strokeWidth="3" />
              <g transform="translate(-17 -34)">
                <rect width="34" height="19" rx="6" fill="#2F80ED" />
                <text x="17" y="13" textAnchor="middle" fontSize="9" fontWeight="800" fill="#FFFFFF">{t('You')}</text>
              </g>
            </g>
          )}

          <text x="48" y="395" fontSize="9.5" fill="#8A6E5E" fontFamily="'DM Sans', sans-serif">
            {t('Tap a facility or help point · emergency exits are red')}
          </text>
        </svg>
      </div>

      <div className="absolute right-2 top-4 flex flex-col gap-1.5">
        <button onClick={() => setZoom((z) => Math.min(1.8, +(z + 0.15).toFixed(2)))} aria-label={t('Zoom in')} className="grid h-8 w-8 place-items-center rounded-lg border border-[#C9A227]/50 bg-[#FFF9EF]/95 text-[#4B1537] shadow"><Plus size={15} /></button>
        <button onClick={() => setZoom((z) => Math.max(0.85, +(z - 0.15).toFixed(2)))} aria-label={t('Zoom out')} className="grid h-8 w-8 place-items-center rounded-lg border border-[#C9A227]/50 bg-[#FFF9EF]/95 text-[#4B1537] shadow"><Minus size={15} /></button>
        <button
          onClick={() => {
            const el = wrapRef.current
            if (!el || !marker) return
            el.scrollTo({ left: marker.x * scale - el.clientWidth / 2, top: 0, behavior: 'smooth' })
          }}
          aria-label={t('Recenter')}
          className="grid h-8 w-8 place-items-center rounded-lg border border-[#C9A227]/50 bg-[#FFF9EF]/95 text-[#4B1537] shadow"
        >
          <LocateFixed size={14} />
        </button>
      </div>

      <div className="flex items-center justify-between border-t border-[#C9A227]/30 bg-[#F0E1C9] px-3 py-1.5 text-[8px] font-semibold text-[#7A5A49]">
        <span>{t('Tap a facility or help point')}</span>
        <span>{t('Emergency exits')} {showExits ? '●' : '○'}</span>
      </div>
    </div>
  )
}
