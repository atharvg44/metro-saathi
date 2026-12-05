import { useEffect, useRef, useState } from 'react'
import { Minus, Plus, LocateFixed } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'

export default function StationImagePlan({ level, stepIndex = 0, stepCount = 3, stepFree = false, className = '' }) {
  const { t } = useLanguage()
  const wrapRef = useRef(null)
  const [zoom, setZoom] = useState(1)
  const [ready, setReady] = useState(false)
  const route = (stepFree ? level.stepFreeRoute : level.route) || level.route
  const scale = (1500 * zoom) / 1600
  const markerRatio = stepCount > 1 ? stepIndex / (stepCount - 1) : 0
  const markerIndex = Math.max(0, Math.min(route.length - 1, Math.round(markerRatio * (route.length - 1))))
  const marker = route[markerIndex]
  const start = route[0]
  const end = route[route.length - 1]
  const pts = route.map(([x, y]) => `${x * 1600},${y * 1200}`).join(' ')
  const toPx = ([x, y]) => ({ x: x * 1600, y: y * 1200 })

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const cx = ((start[0] + end[0]) / 2) * 1600 * scale
    const cy = ((start[1] + end[1]) / 2) * 1200 * scale
    el.scrollTo({ left: Math.max(0, cx - el.clientWidth / 2), top: Math.max(0, cy - el.clientHeight / 2), behavior: 'smooth' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level.id, stepFree, scale])

  const startPx = toPx(start)
  const endPx = toPx(end)
  const markerPx = toPx(marker)

  return (
    <div className={`relative overflow-hidden rounded-[16px] border border-[#C9A227]/50 bg-[#EEE2CE] ${className}`}>
      <div ref={wrapRef} className="no-scrollbar h-[365px] overflow-auto">
        <div className="relative" style={{ width: `${1500 * zoom}px` }}>
          <img
            src={level.image}
            alt={t(level.label)}
            onLoad={() => setReady(true)}
            draggable={false}
            className="block h-auto w-full select-none"
          />
          {ready && (
            <svg
              viewBox="0 0 1600 1200"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <defs>
                <filter id="img-route-glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#2F80ED" floodOpacity="0.45" />
                </filter>
              </defs>

              {/* blue route like the referral map */}
              <g fill="none" strokeLinecap="round" strokeLinejoin="round" filter="url(#img-route-glow)">
                <polyline points={pts} stroke="#FFFFFF" strokeWidth="14" opacity="0.95" />
                <polyline points={pts} stroke="#2F80ED" strokeWidth="7" />
              </g>

              {/* start dot */}
              <g transform={`translate(${startPx.x} ${startPx.y})`}>
                <circle r="18" fill="#2F80ED" opacity="0.22" className="pulse-ring" />
                <circle r="10" fill="#2F80ED" stroke="#FFFFFF" strokeWidth="3" />
              </g>

              {/* current dot follows the step */}
              <g transform={`translate(${markerPx.x} ${markerPx.y})`}>
                <circle r="16" fill="#2F80ED" opacity="0.2" className="pulse-ring" />
                <circle r="9" fill="#2F80ED" stroke="#FFFFFF" strokeWidth="3" />
                <g transform="translate(-16 -30)">
                  <rect width="32" height="18" rx="6" fill="#2F80ED" />
                  <text x="16" y="12.5" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#fff">{t('You')}</text>
                </g>
              </g>

              {/* destination pin */}
              <g transform={`translate(${endPx.x} ${endPx.y})`}>
                <path d="M0 2 C-10 -9 -13 -14 -13 -20 A13 13 0 1 1 13 -20 C13 -14 10 -9 0 2Z" fill="#D7263D" stroke="#FFF" strokeWidth="2.4" />
                <circle cx="0" cy="-20" r="4.6" fill="#FFF" />
                <g transform="translate(15 -44)">
                  <rect width={Math.max(70, level.dest.length * 7.4)} height="20" rx="5" fill="#FFF9EF" stroke="#D7263D" strokeWidth="1.2" />
                  <text x="7" y="13.5" fontSize="9" fontWeight="700" fill="#5B2E1E">{level.dest}</text>
                </g>
              </g>
            </svg>
          )}
        </div>
      </div>

      <div className="absolute right-2 top-2 flex flex-col gap-1.5">
        <button onClick={() => setZoom((z) => Math.min(1.7, +(z + 0.15).toFixed(2)))} aria-label={t('Zoom in')} className="grid h-8 w-8 place-items-center rounded-lg border border-[#C9A227]/60 bg-[#FFF9EF]/95 text-[#4B1537] shadow"><Plus size={15} /></button>
        <button onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.15).toFixed(2)))} aria-label={t('Zoom out')} className="grid h-8 w-8 place-items-center rounded-lg border border-[#C9A227]/60 bg-[#FFF9EF]/95 text-[#4B1537] shadow"><Minus size={15} /></button>
        <button
          onClick={() => {
            const el = wrapRef.current
            if (!el) return
            el.scrollTo({ left: marker.x * 1600 * scale - el.clientWidth / 2, top: marker.y * 1200 * scale - el.clientHeight / 2, behavior: 'smooth' })
          }}
          aria-label={t('Recenter')}
          className="grid h-8 w-8 place-items-center rounded-lg border border-[#C9A227]/60 bg-[#FFF9EF]/95 text-[#4B1537] shadow"
        >
          <LocateFixed size={14} />
        </button>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-[#4B1537]/85 px-2.5 py-1 text-[8px] font-semibold text-[#F7E8D0] backdrop-blur">
        <span>{t(level.label)}</span>
        <span>{t('Scroll to explore · zoom with +')}</span>
      </div>
    </div>
  )
}
