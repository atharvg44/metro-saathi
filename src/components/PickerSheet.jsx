import { useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import { LINES, STATIONS } from '../data/metroData'
import { LineDot } from './LinePill'
import { useLanguage } from '../i18n/LanguageContext'
import { useTrip } from '../context/TripContext'

export default function PickerSheet({ open, onClose, title = 'Choose a station', onPick, currentId }) {
  const { t } = useLanguage()
  const { stationLabel } = useTrip()
  const [q, setQ] = useState('')

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return STATIONS.filter((s) => {
      if (!needle) return true
      const label = stationLabel(s.id, s.name).toLowerCase()
      return label.includes(needle) || s.name.toLowerCase().includes(needle) || (s.full || '').toLowerCase().includes(needle)
    })
  }, [q, stationLabel])

  if (!open) return null

  return (
    <div className="absolute inset-0 z-[70] flex flex-col justify-end">
      <button aria-label={t('Close')} className="absolute inset-0 bg-[#2E1B24]/45 backdrop-blur-[2px]" onClick={onClose} />
      <div className="sheet-up relative mx-2 mb-2 flex max-h-[82%] flex-col overflow-hidden rounded-[26px] border border-[#C9A227]/50 bg-[#FFF9EF] shadow-[0_-20px_60px_-20px_rgba(45,12,30,.6)]">
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-[#D8C2A6]" />
        <div className="flex items-center justify-between px-5 pt-3">
          <h3 className="font-display text-[19px] font-bold text-[#3D1030]">{title}</h3>
          <button onClick={onClose} aria-label={t('Close')} className="grid h-8 w-8 place-items-center rounded-full bg-[#F4E6D1] text-[#6B4B58]">
            <X size={16} />
          </button>
        </div>
        <div className="mx-4 mt-3 flex items-center gap-2 rounded-xl border border-[#C9A227]/40 bg-white/80 px-3 py-2.5">
          <Search size={15} className="text-[#8A6E5E]" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('Search a station')}
            className="w-full bg-transparent text-[13px] text-[#2E1B24] outline-none placeholder:text-[#A68B78]"
          />
        </div>
        <div className="mt-2 flex-1 overflow-y-auto px-2 pb-4">
          {list.map((s) => (
            <button
              key={s.id}
              onClick={() => {
                onPick?.(s)
                onClose()
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-[#F6E8D3] ${currentId === s.id ? 'bg-[#F6E8D3]' : ''}`}
            >
              <span className="flex w-3 flex-col items-center gap-1">
                {s.lines.map((l) => (
                  <LineDot key={l} line={l} size={7} />
                ))}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold text-[#2E1B24]">{stationLabel(s.id, s.name)}</span>
                <span className="block truncate text-[9.5px] text-[#8A6E5E]">
                  {s.lines.map((l) => t(LINES[l].name)).join(' · ')}
                  {s.status === 'closed' ? ` · ${t('Opening soon')}` : ''}
                </span>
              </span>
              {s.hub && (
                <span className="rounded-full bg-[#C9A227]/15 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wide text-[#8A6E27]">{t('Interchange')}</span>
              )}
            </button>
          ))}
          {!list.length && <p className="px-3 py-6 text-center text-[12px] text-[#8A6E5E]">{t('No station found.')}</p>}
        </div>
      </div>
    </div>
  )
}
