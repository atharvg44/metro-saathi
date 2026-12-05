import { Bike, Car, ChevronRight, ExternalLink } from 'lucide-react'
import MiniRoute from './MiniRoute'
import Peacock from './Peacock'
import LinePill from './LinePill'
import { viewFromResult } from '../lib/trip'
import { LINES } from '../data/metroData'

export default function AiRouteCard({ result, stations, lang, t, onStart }) {
  const view = viewFromResult(result, stations, lang, t)
  if (!view) return null
  return (
    <div className="rounded-2xl border border-[#C9A227]/45 bg-[#FFF9EF] p-3 shadow-sm">
      <div className="flex items-center gap-1.5">
        <Peacock className="h-5 w-5" />
        <span className="text-[9px] font-bold uppercase tracking-wide text-[#8A6E5E]">{t("Here's your best route")}</span>
      </div>

      <div className="mt-1.5 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate text-[12.5px] font-bold text-[#2E1B24]">{view.fromName} → {view.toName}</div>
          <div className="mt-1 flex flex-wrap items-center gap-1">
            {view.lines.map((line, i) => (
              <span key={line} className="flex items-center gap-1">
                {i > 0 && <ChevronRight size={10} className="text-[#A68B78]" />}
                <LinePill line={line} />
              </span>
            ))}
          </div>
        </div>
        <div className="shrink-0 text-right">
          <div className="font-display text-[18px] font-bold leading-none text-[#3D1030]">₹{view.fare.total ?? '—'}</div>
          <div className="text-[8px] text-[#8A6E5E]">~{view.minutes} {t('min')}</div>
        </div>
      </div>

      <div className="mt-2 h-[64px] overflow-hidden rounded-xl border border-[#C9A227]/30">
        <MiniRoute className="h-full w-full" labels={false} fit={false} />
      </div>

      <div className="mt-1.5 flex items-center justify-between text-[8px] text-[#8A6E5E]">
        <span>{view.transfer ? t('Change at {station}', { station: view.transferName }) : t('Direct route')}</span>
        <span className="font-bold text-[#2E7D32]">
          {view.tickets.length} {t('tickets')} · {t('1 payment')}
        </span>
      </div>

      {view.cabs?.length > 0 && (
        <div className="mt-2 rounded-xl border border-[#C9A227]/30 bg-[#FBF1DF] p-2">
          <div className="flex items-center justify-between">
            <span className="text-[8px] font-bold uppercase tracking-wide text-[#8A5A16]">
              {t('Last mile to {place}', { place: view.place })}
            </span>
            <span className="text-[7.5px] text-[#8A6E5E]">{t('Opens app')}</span>
          </div>
          <div className="mt-1 grid grid-cols-3 gap-1">
            {view.cabs.map((cab) => (
              <button
                key={cab.id}
                onClick={() => window.open(cab.link, '_blank', 'noopener,noreferrer')}
                className="rounded-lg border border-[#C9A227]/30 bg-[#FFF9EF] px-1.5 py-1 text-left"
              >
                <span className="flex items-center gap-1 text-[8.5px] font-bold text-[#2E1B24]">
                  {cab.id === 'rapido' ? <Bike size={9} /> : <Car size={9} />} {cab.name}
                  <ExternalLink size={7} className="ml-auto text-[#A68B78]" />
                </span>
                <span className="text-[9px] font-bold text-[#3D1030]">₹{cab.price} · {cab.eta} {t('min')}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <button onClick={() => onStart(result)} className="btn-primary mt-2 !py-2 !text-[10.5px]">
        {t('Start journey')} <ChevronRight size={13} />
      </button>
    </div>
  )
}
