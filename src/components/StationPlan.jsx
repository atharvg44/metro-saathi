import { useState } from 'react'
import { Plus, Minus, MapPin } from 'lucide-react'
import { DISTRICT_COURT } from '../data/indoor'
import { useLanguage } from '../i18n/LanguageContext'

const VW = 400
const VH = 420

function nodeAt(id) {
  return DISTRICT_COURT.nodes.find((n) => n.id === id)
}
function levelAt(id) {
  return DISTRICT_COURT.levels.find((l) => l.id === id)
}

function LiftBadge({ x, y, label }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-12" y="-12" width="24" height="24" rx="5" fill="#FFF9EF" stroke="#0F766E" strokeWidth="1.7" />
      <path d="M-4.5 -2.5 L0 -8 L4.5 -2.5M-4.5 2.5 L0 8 L4.5 2.5" fill="none" stroke="#0F766E" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <text x="0" y="22" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#0F766E">{label}</text>
    </g>
  )
}

function EscalatorBadge({ x, y, label = 'Escalator' }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-12" y="-12" width="24" height="24" rx="5" fill="#FFF9EF" stroke="#8A6E5E" strokeWidth="1.4" />
      <path d="M-6 6 L-2 2 L2 2 L6 -4" fill="none" stroke="#5B4350" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-6 2 L-6 6 L-2 6" fill="none" stroke="#5B4350" strokeWidth="1.6" strokeLinecap="round" />
      <text x="0" y="22" textAnchor="middle" fontSize="7.5" fontWeight="600" fill="#6B4B58">{label}</text>
    </g>
  )
}

export default function StationPlan({ stepFree = false, className = '' }) {
  const { t } = useLanguage()
  const [zoom, setZoom] = useState(1)
  const pinkArrival = nodeAt('ELEV_PINK_ARRIVE')
  const concourse = nodeAt('CONC')
  const purple = nodeAt('UG_PURPLE')
  const routeColor = stepFree ? '#0F766E' : '#C9A227'

  const pathD = `M${pinkArrival.x} ${levelAt('ELEV').y} C 300 ${levelAt('ELEV').y + 60}, 240 ${levelAt('CONC').y - 40}, ${concourse.x} ${levelAt('CONC').y} L${purple.x} ${levelAt('UG').y}`

  return (
    <div className={`relative overflow-hidden rounded-[20px] border border-[#C9A227]/40 bg-[#FFF9EF] ${className}`}>
      <div className="grid grid-cols-4 gap-1 border-b border-[#C9A227]/25 bg-[#F9EDD9] px-2 py-1.5">
        {DISTRICT_COURT.levels.map((l, i) => (
          <div key={l.id} className="text-center">
            <div className={`mx-auto mb-1 h-1 w-6 rounded-full ${i === 0 ? 'bg-[#00ACC1]' : i === 1 ? 'bg-[#C9A227]' : 'bg-[#7B1FA2]'}`} />
            <div className="text-[7.5px] font-bold uppercase tracking-wide text-[#7A5A49]">{t(l.short)}</div>
          </div>
        ))}
      </div>

      <svg viewBox={`0 0 ${VW} ${VH}`} className="block h-auto w-full">
        <defs>
          <pattern id="plan-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" fill="none" stroke="#C9A227" strokeWidth="0.4" opacity="0.22" />
          </pattern>
        </defs>
        <rect width={VW} height={VH} fill="url(#plan-grid)" />

        <g transform={`translate(${VW / 2} ${VH / 2}) scale(${zoom}) translate(${-VW / 2} ${-VH / 2})`}>
          <rect x="10" y="14" width={VW - 20} height={VH - 28} rx="16" fill="#FBF2E2" stroke="#D8BE93" strokeWidth="1.2" strokeDasharray="4 5" />

          {DISTRICT_COURT.levels.map((l) => (
            <g key={l.id}>
              <rect x="24" y={l.y - 15} width={VW - 48} height="30" rx="8" fill={l.accent} opacity="0.055" />
              <line x1="24" y1={l.y} x2={VW - 24} y2={l.y} stroke={l.accent} strokeWidth="0.9" strokeDasharray="3 4" opacity="0.4" />
              <text x="30" y={l.y - 20} fontSize="8.5" fontWeight="700" letterSpacing="0.08em" fill={l.accent}>
                {t(l.label).toUpperCase()}
              </text>
            </g>
          ))}

          {/* structural links */}
          <g fill="none" stroke="#B9A48C" strokeWidth="1.6" strokeDasharray="3 3" opacity="0.8">
            <path d={`M76 66 C 110 130, 150 210, 190 262`} />
            <path d={`M156 66 C 170 130, 180 210, 190 262`} />
            <path d={`M254 66 C 230 130, 205 210, 190 262`} />
            <path d={`M332 66 C 300 130, 235 210, 190 262`} />
            <path d={`M190 164 L190 262`} />
          </g>

          {/* active path */}
          <path d={pathD} fill="none" stroke="#FFF9EF" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          <path
            d={pathD}
            fill="none"
            stroke={routeColor}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="route-dash"
          />

          {DISTRICT_COURT.nodes.map((n) => {
            const level = levelAt(n.level)
            const isStart = n.id === 'ELEV_PINK_ARRIVE'
            const isEnd = n.id === 'UG_PURPLE'
            return (
              <g key={n.id}>
                <rect
                  x={n.x - 32}
                  y={level.y - 9}
                  width="64"
                  height="18"
                  rx="7"
                  fill="#FFF9EF"
                  stroke={n.color}
                  strokeWidth="2.2"
                />
                <rect x={n.x - 22} y={level.y - 2} width="44" height="4" rx="2" fill={n.color} opacity="0.5" />
                <text x={n.x} y={level.y + 24} textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#5B4350">
                  {t(n.short)}
                </text>
                {isStart && (
                  <>
                    <circle cx={n.x} cy={level.y - 24} r="9" fill="#E91E63" opacity="0.35" className="pulse-ring" />
                    <circle cx={n.x} cy={level.y - 24} r="6.5" fill="#E91E63" stroke="#FFF9EF" strokeWidth="2" />
                    <g transform={`translate(${n.x - 38} ${level.y - 48})`}>
                      <rect width="76" height="16" rx="8" fill="#4B1537" />
                      <text x="38" y="11" textAnchor="middle" fontSize="8" fontWeight="700" fill="#F7E8D0">{t('You are here').toUpperCase()}</text>
                    </g>
                  </>
                )}
                {isEnd && (
                  <g transform={`translate(${n.x + 40} ${level.y - 8})`}>
                    <rect width="72" height="16" rx="8" fill="#7B1FA2" />
                    <text x="36" y="11" textAnchor="middle" fontSize="8" fontWeight="700" fill="#fff">{t('To Mandai')}</text>
                  </g>
                )}
              </g>
            )
          })}

          {/* mode badges on the active route */}
          {stepFree ? (
            <>
              <LiftBadge x={276} y={168} label={t('Lift 3')} />
              <LiftBadge x={210} y={318} label={t('Lift 1')} />
            </>
          ) : (
            <>
              <EscalatorBadge x={282} y={170} label={t('Escalator')} />
              <EscalatorBadge x={214} y={318} label={t('Escalator')} />
            </>
          )}

          {/* AFC gates at concourse */}
          <g transform="translate(340 250)" opacity="0.9">
            <rect x="-3" y="-13" width="6" height="26" rx="2" fill="#7B1FA2" opacity="0.35" />
            <rect x="13" y="-13" width="6" height="26" rx="2" fill="#7B1FA2" opacity="0.35" />
            <path d="M1 -6 L11 -6 M1 0 L11 0 M1 6 L11 6" stroke="#7B1FA2" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
            <text x="8" y="26" textAnchor="middle" fontSize="7" fontWeight="700" fill="#7B1FA2">AFC</text>
          </g>
        </g>
      </svg>

      <div className="absolute bottom-10 right-2 flex flex-col gap-1.5">
        <button onClick={() => setZoom((z) => Math.min(1.35, +(z + 0.15).toFixed(2)))} aria-label="Zoom in" className="grid h-7 w-7 place-items-center rounded-lg border border-[#C9A227]/50 bg-[#FFF9EF]/95 text-[#4B1537] shadow-sm">
          <Plus size={14} />
        </button>
        <button onClick={() => setZoom((z) => Math.max(0.85, +(z - 0.15).toFixed(2)))} aria-label="Zoom out" className="grid h-7 w-7 place-items-center rounded-lg border border-[#C9A227]/50 bg-[#FFF9EF]/95 text-[#4B1537] shadow-sm">
          <Minus size={14} />
        </button>
      </div>

      <div className="pointer-events-none absolute bottom-2 left-3 flex items-center gap-1 rounded-full bg-[#4B1537]/90 px-2 py-1 text-[7.5px] font-semibold uppercase tracking-wide text-[#F7E8D0]">
        <MapPin size={9} /> {t('District Court · simulation')}
      </div>
    </div>
  )
}

export function IndoorLegend() {
  const { t } = useLanguage()
  const items = [
    { label: 'Lift', icon: 'lift' },
    { label: 'Escalator', icon: 'esc' },
    { label: 'Stairs', icon: 'stairs' },
    { label: 'Tickets', icon: 'ticket' },
    { label: 'AFC Gates', icon: 'afc' },
    { label: 'Platform', icon: 'platform' },
  ]
  return (
    <div className="grid grid-cols-3 gap-x-2 gap-y-1.5">
      {items.map((it) => (
        <div key={it.label} className="flex items-center gap-1.5 text-[9px] font-semibold text-[#6B4B58]">
          <span className="grid h-5 w-5 place-items-center rounded-md border border-[#C9A227]/40 bg-[#FFF9EF]">
            {it.icon === 'lift' && <span className="text-[9px] font-black text-[#0F766E]">⇕</span>}
            {it.icon === 'esc' && <span className="text-[10px] text-[#4B1537]">⌁</span>}
            {it.icon === 'stairs' && <span className="text-[9px] text-[#4B1537]">▤</span>}
            {it.icon === 'ticket' && <span className="text-[9px] text-[#B0124B]">▭</span>}
            {it.icon === 'afc' && <span className="text-[9px] text-[#7B1FA2]">∥</span>}
            {it.icon === 'platform' && <span className="h-1 w-3.5 rounded bg-[#E91E63]" />}
          </span>
          {t(it.label)}
        </div>
      ))}
    </div>
  )
}
