import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight, Layers, MapPin, Navigation, X } from 'lucide-react'
import NetworkMap from '../components/NetworkMap'
import LinePill from '../components/LinePill'
import { Chip, Screen, TopBar } from '../components/ui'
import { LINES, LINE_ORDER, STATIONS } from '../data/metroData'
import { useTrip } from '../context/TripContext'
import { useLanguage } from '../i18n/LanguageContext'

const FILTERS = [
  { id: 'all', label: 'All lines' },
  { id: 'L1', label: 'Purple' },
  { id: 'L2', label: 'Aqua' },
  { id: 'L3', label: 'Pink' },
]

export default function NetworkMapScreen() {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const { setFrom, setTo, flash, stationLabel } = useTrip()
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState(null)

  return (
    <Screen>
      <TopBar
        title={t('Pune Metro Map')}
        backTo="/"
        subtitle={`${STATIONS.length} ${t('stations')} · 3 ${t('lines')} · 2 ${t('operators')}`}
        right={
          <span className="grid h-9 w-9 place-items-center rounded-full border border-[#4B1537]/12 bg-[#FFF9EF]/80 text-[#4B1537]">
            <Layers size={17} />
          </span>
        }
      />

      <div className="screen-body px-4 pb-4">
        <div className="flex gap-1.5 overflow-x-auto pb-2 no-scrollbar">
          {FILTERS.map((f) => (
            <Chip key={f.id} active={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.id !== 'all' && <span className="h-1.5 w-1.5 rounded-full" style={{ background: LINES[f.id].color }} />}
              {f.id === 'all' ? t('All lines') : t(LINES[f.id].name)}
            </Chip>
          ))}
        </div>

        <div className="relative aspect-[96/130] w-full overflow-hidden rounded-[22px] border border-[#C9A227]/45 bg-[#FBF1DF] shadow-[0_16px_36px_-28px_rgba(75,21,55,.6)]">
          <NetworkMap
            filter={filter}
            selectedId={selected?.id}
            onSelect={setSelected}
            showRoute
            showHere
            className="h-full w-full"
          />

          {selected && (
            <div className="sheet-up absolute inset-x-2 bottom-2 z-20 rounded-2xl border border-[#C9A227]/50 bg-[#FFF9EF]/98 p-3 shadow-xl backdrop-blur">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <MapPin size={13} className="shrink-0 text-[#B0124B]" />
                    <h3 className="truncate font-display text-[17px] font-bold text-[#3D1030]">{selected.name}</h3>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {selected.lines.map((l) => (
                      <LinePill key={l} line={l} />
                    ))}
                    {selected.status === 'closed' && (
                      <span className="rounded-full bg-[#EADCC6] px-2 py-1 text-[9px] font-bold text-[#8A6E5E]">Opening soon</span>
                    )}
                  </div>
                </div>
                <button onClick={() => setSelected(null)} aria-label="Close" className="grid h-7 w-7 place-items-center rounded-full bg-[#F4E6D1] text-[#6B4B58]">
                  <X size={14} />
                </button>
              </div>
              <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                <button
                  onClick={() => {
                    setFrom({ id: selected.id, name: selected.name })
                    flash(`From · ${selected.name}`)
                    setSelected(null)
                  }}
                  className="rounded-xl border border-[#7B1FA2]/25 bg-[#F5EAF8] px-2 py-2 text-[10px] font-bold text-[#7B1FA2]"
                >
                  Set as From
                </button>
                <button
                  onClick={() => {
                    setTo({ id: selected.id, name: selected.name })
                    flash(`To · ${selected.name}`)
                    setSelected(null)
                  }}
                  className="rounded-xl border border-[#E91E63]/25 bg-[#FCE7EF] px-2 py-2 text-[10px] font-bold text-[#B0124B]"
                >
                  Set as To
                </button>
                <button
                  onClick={() => {
                    setTo({ id: selected.id, name: selected.name })
                    navigate('/results')
                  }}
                  className="flex items-center justify-center gap-1 rounded-xl bg-[#4B1537] px-2 py-2 text-[10px] font-bold text-[#F7E8D0]"
                >
                  <Navigation size={11} /> Plan
                </button>
              </div>
              {selected.hub && (
                <button onClick={() => navigate('/indoor')} className="mt-1.5 w-full rounded-xl border border-[#C9A227]/40 py-1.5 text-[9.5px] font-semibold text-[#8A6E27]">
                  View District Court indoor map →
                </button>
              )}
            </div>
          )}
        </div>

        <div className="mt-2 flex items-center justify-between px-1">
          <div className="flex items-center gap-3 text-[8px] font-semibold text-[#6B4B58]">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full border-2 border-[#7B1FA2] bg-[#FFF9EF]" /> {t('Operational')}
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full border border-dashed border-[#A08B76] bg-[#EFE3D0]" /> {t('Opening soon')}
            </span>
          </div>
          <span className="text-[8px] text-[#A68B78]">{STATIONS.length} {t('stations')}</span>
        </div>

        <div className="card mt-2 p-3.5">
          <div className="flex items-center justify-between">
            <h2 className="label-caps !text-[8px]">Line guide</h2>
            <span className="text-[8px] text-[#8A6E5E]">Tap a line to filter</span>
          </div>
          <div className="mt-1 divide-y divide-[#E7D2B3]/70">
            {Object.values(LINES).map((l) => {
              const count = LINE_ORDER[l.id].length
              const closed = STATIONS.filter((s) => s.lines.includes(l.id) && s.status === 'closed').length
              return (
                <button key={l.id} onClick={() => setFilter(filter === l.id ? 'all' : l.id)} className="flex w-full items-center gap-2.5 py-2 text-left">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: l.color }} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10.5px] font-bold text-[#2E1B24]">{l.name}</span>
                    <span className="block text-[8px] text-[#8A6E5E]">
                      {l.operator} · {count} stations{closed ? ` · ${closed} opening soon` : ''}
                    </span>
                  </span>
                  <ChevronRight size={14} className="text-[#A68B78]" />
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between px-1">
          <p className="flex items-center gap-1.5 text-[8.5px] font-medium text-[#8A6E5E]">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E91E63] opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#E91E63]" />
            </span>
            You are here · Hinjewadi Ph I
          </p>
          <span className="text-[8.5px] text-[#A68B78]">Pinch or use + to zoom</span>
        </div>
      </div>
    </Screen>
  )
}
