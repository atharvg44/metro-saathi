import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BellRing,
  ChevronRight,
  Compass,
  Layers,
  LifeBuoy,
  MapPin,
  RotateCcw,
  SkipForward,
  TrainFront,
  Volume2,
} from 'lucide-react'
import PlatformArt from '../components/PlatformArt'
import LinePill from '../components/LinePill'
import { IconButton, Screen, TopBar } from '../components/ui'
import { useTrip } from '../context/TripContext'
import { useLanguage } from '../i18n/LanguageContext'
import { LINES } from '../data/metroData'
import { speak } from '../lib/speech'

const VOICE = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' }

export default function Journey() {
  const navigate = useNavigate()
  const { t, lang } = useLanguage()
  const {
    view,
    loading,
    flash,
    activeTicket,
    setActiveTicket,
    journeyPhase,
    journeyStage,
    journeyStops,
    journeyAtTransfer,
    journeyComplete,
    advanceJourney,
    skipToTransfer,
    resetJourney,
  } = useTrip()

  // When the first leg reaches District Court, open the indoor guide automatically.
  useEffect(() => {
    if (journeyPhase !== 1) return
    flash(t('Arriving at District Court · opening the indoor guide'))
    const timer = window.setTimeout(() => navigate('/station'), 900)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [journeyPhase])

  if (loading && !view) {
    return (
      <Screen>
        <TopBar title={t('Live Journey')} backTo="/" />
        <div className="flex flex-1 items-center justify-center">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-[#C9A227]/40 border-t-[#4B1537]" />
        </div>
      </Screen>
    )
  }
  if (!view) {
    return (
      <Screen>
        <TopBar title={t('Live Journey')} backTo="/" />
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
          <p className="text-[12px] font-semibold text-[#2E1B24]">{t('No active trip. Plan one from the home screen.')}</p>
          <button onClick={() => navigate('/')} className="btn-primary !w-auto !px-5 !py-2 !text-[11px]">{t('Plan a trip')}</button>
        </div>
      </Screen>
    )
  }

  const ride = journeyPhase === 2 ? view.lastRide : view.firstRide
  const line = ride?.lineId || view.lines[0]
  const platform = ride?.platform || ''
  const platformShort = platform.match(/Platform\s*(\d+)/i)?.[1] || platform || '—'
  const atLast = journeyStops.length > 0 && journeyStage >= journeyStops.length - 1
  const nextId = atLast ? ride?.to : journeyStops[journeyStage + 1] || ride?.to
  const nextName = nextId ? view.stationLabel(nextId) : view.toName
  const stopsLeft = Math.max(0, journeyStops.length - 1 - journeyStage)
  const pct = journeyStops.length > 1 ? Math.min(100, (journeyStage / (journeyStops.length - 1)) * 100) : 0
  const alightStation = journeyPhase === 2 ? view.toName : view.transferName || view.toName
  const ticketLine = view.tickets[activeTicket]?.line || view.tickets[0]?.line
  const otherTicketLine = view.tickets.find((_, i) => i !== activeTicket)?.line
  const nextTicketLine = journeyPhase === 0 && view.tickets.length > 1 ? otherTicketLine : ticketLine
  const read = () =>
    speak(`${t('Next station')}: ${nextName}. ${t('Stops left')}: ${stopsLeft}`, VOICE[lang] || 'en-IN')
  const nextTicket = () => {
    if (view.tickets.length > 1) {
      setActiveTicket(activeTicket === 0 ? 1 : 0)
      flash(t('Switched to the other ticket'))
    } else {
      flash(t('One ticket for this trip'))
    }
  }

  return (
    <Screen>
      <TopBar
        title={t('Live Journey')}
        backTo="/"
        subtitle={`${view.fromName} → ${view.toName}`}
        right={
          <IconButton label={t('Read aloud')} onClick={read}>
            <Volume2 size={16} />
          </IconButton>
        }
      />

      <div className="screen-body px-4 pb-5">
        <div className="fade-up relative overflow-hidden rounded-[24px] border border-[#C9A227]/40 bg-[linear-gradient(145deg,#5B1478_0%,#4B1537_55%,#3A0F2B_100%)] p-4 text-[#FFF9EF] shadow-[0_18px_34px_-22px_rgba(75,21,55,.9)]">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#E7CE8C]/10 blur-xl" />
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E7CE8C]/40 bg-white/10 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.16em] text-[#F3DFA9]">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F3DFA9] opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#F3DFA9]" />
              </span>
              {journeyPhase === 1 ? t('Interchange') : t('Live')}
            </span>
            <div className="flex items-center gap-1">
              <LinePill line={line} className="!border-white/20 !bg-white/10 !text-[#F7E8D0]" />
              {journeyPhase === 0 && view.transfer && <span className="text-[8px] text-[#F3DFA9]">→ {t(LINES[view.transferToLine || 'L1']?.name || '')}</span>}
            </div>
          </div>

          <div className="mt-3 flex items-center gap-3">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-[#E7CE8C]/40 bg-white/10">
              <TrainFront size={23} className="text-[#F3DFA9]" />
            </span>
            <div className="min-w-0">
              <div className="text-[8.5px] font-semibold uppercase tracking-[0.14em] text-[#E7CE8C]/90">
                {journeyPhase === 1 ? t('Interchange') : t('Next station')}
              </div>
              <div className="truncate font-display text-[24px] font-bold leading-tight">
                {journeyPhase === 1 ? view.transferName || 'District Court' : nextName}
              </div>
              <div className="text-[10px] text-[#F7E8D0]/80">
                {journeyPhase === 1
                  ? t('Follow the indoor guide')
                  : atLast
                    ? t('Arriving now')
                    : t('Arriving in 2 min · {n} stops away', { n: Math.max(1, stopsLeft) })}
              </div>
            </div>
          </div>

          <div className="mt-4">
            <div className="relative h-1 rounded-full bg-white/20">
              <div className="absolute inset-y-0 left-0 rounded-full bg-[#E7CE8C]" style={{ width: `${Math.max(4, pct)}%` }} />
              {[0, 50, 100].map((p) => (
                <span key={p} className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#F3DFA9]" style={{ left: `${p}%`, background: p <= pct ? '#E7CE8C' : '#5B1478' }} />
              ))}
              <span className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#3A0F2B] bg-[#F3DFA9] shadow-[0_0_0_4px_rgba(231,206,140,.25)]" style={{ left: `${Math.max(2, Math.min(98, pct))}%` }} />
            </div>
            <div className="mt-2 flex justify-between gap-2 text-[8.5px] font-semibold text-[#F7E8D0]/75">
              <span className="truncate">{view.stationLabel(ride?.from)}</span>
              <span className="truncate text-center text-[#F3DFA9]">{nextName}</span>
              <span className="truncate text-right">{view.stationLabel(ride?.to)}</span>
            </div>
          </div>
        </div>

        <div className="card fade-up delay-1 mt-3 overflow-hidden">
          <div className="relative h-[145px] overflow-hidden">
            <PlatformArt className="h-full w-full" />
            <span className="absolute left-3 top-3 rounded-full bg-black/45 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wide text-white backdrop-blur">
              {view.stationLabel(ride?.to)} · {t('platform view')}
            </span>
            <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-[#F3DFA9] px-2 py-0.5 text-[8.5px] font-bold text-[#3D1030]">
              <MapPin size={9} /> {t('Platform')} {platformShort}
            </span>
            <div className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-xl bg-black/40 px-2.5 py-1.5 text-white backdrop-blur-sm">
              <span className="text-[9px] font-semibold">{t('{line} towards {towards}', { line: t(LINES[line]?.name || line), towards: view.stationLabel(ride?.towards) })}</span>
              <span className="text-[8px] text-white/75">{t('Latest position')}</span>
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-[#E7D2B3]">
            {[
              { icon: Compass, label: t('Direction'), value: view.stationLabel(ride?.towards) },
              { icon: Layers, label: t('Platform'), value: platformShort },
              { icon: MapPin, label: t('Stops left'), value: String(stopsLeft) },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="px-2 py-3 text-center">
                <Icon size={15} className="mx-auto text-[#4B1537]" />
                <div className="mt-1 text-[7.5px] font-bold uppercase tracking-wide text-[#8A6E5E]">{label}</div>
                <div className="mt-0.5 truncate text-[11px] font-bold leading-tight text-[#2E1B24]" title={value}>{value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* demo journey controls */}
        <div className="card fade-up delay-2 mt-3 p-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="label-caps !text-[7.5px]">{t('Demo journey')}</div>
              <div className="text-[9px] text-[#8A6E5E]">
                {journeyPhase === 2 ? t('Purple Line leg') : t('Pink Line leg')} · {journeyStops.length} {t('stops')}
              </div>
            </div>
            <span className="rounded-full bg-[#F2E3CD] px-2 py-0.5 text-[8px] font-bold text-[#6B4B58]">
              {journeyStage + 1}/{journeyStops.length}
            </span>
          </div>
          <div className="mt-2 flex gap-1.5">
            <button
              onClick={() => {
                if (journeyComplete) {
                  resetJourney()
                  return
                }
                advanceJourney()
              }}
              className="btn-primary !py-2 !text-[10px]"
            >
              {journeyComplete ? t('Start over') : journeyAtTransfer ? t('Open indoor guide') : t('Next stop')}
              {journeyComplete ? <RotateCcw size={12} /> : <ChevronRight size={13} />}
            </button>
            {journeyPhase === 0 && view.transfer && !journeyAtTransfer && (
              <button onClick={skipToTransfer} className="btn-ghost !w-auto !px-2.5 !py-2 !text-[9px]">
                <SkipForward size={12} /> {t('Skip to DC')}
              </button>
            )}
          </div>
        </div>

        <button
          onClick={() => {
            if (journeyAtTransfer) {
              advanceJourney()
            } else if (journeyPhase === 2) {
              flash(t('You have arrived at {station}', { station: view.toName }))
            } else {
              navigate('/station')
            }
          }}
          className="fade-up delay-2 mt-3 flex w-full items-center gap-3 rounded-2xl border border-[#C9A227]/50 bg-[linear-gradient(100deg,#FBE7C6,#F7D9A8)] px-3.5 py-3 text-left"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/60 text-[#8A5A16]">
            <BellRing size={17} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-bold text-[#5B3A12]">
              {journeyPhase === 2
                ? t('Get ready to alight at {station}', { station: view.toName })
                : journeyAtTransfer
                  ? t("You're at District Court · open the indoor route")
                  : t('Get ready to change at {station}', { station: view.transferName || 'District Court' })}
            </span>
            <span className="block text-[9px] text-[#8A6A3A]">
              {journeyPhase === 2 ? t('Follow the exit signs at your destination') : t('Pink → Purple · follow the Purple Line signs')}
            </span>
          </span>
          <ChevronRight size={16} className="text-[#8A5A16]" />
        </button>

        <div className="fade-up delay-3 mt-2.5 flex items-center justify-between rounded-2xl border border-[#7B1FA2]/15 bg-[#F8F0FA] px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <span className="text-[9px] font-bold uppercase tracking-wide text-[#7B1FA2]">{t('Next')}</span>
            <span className="truncate text-[9.5px] text-[#6B4B58]">
              {view.tickets.length > 1
                ? t('Switch to your {line} ticket', { line: t(LINES[nextTicketLine]?.name || nextTicketLine) })
                : t('Use your {line} ticket', { line: t(LINES[ticketLine]?.name || ticketLine) })}
            </span>
          </div>
          <button onClick={nextTicket} aria-label={t('Switch ticket')}>
            <ArrowRight size={14} className="text-[#7B1FA2]" />
          </button>
        </div>

        <button onClick={() => navigate('/lost')} className="btn-ghost mt-3 w-full !py-2.5 !text-[11px]">
          <LifeBuoy size={15} /> {t('Need help? Show camera')}
        </button>
      </div>
    </Screen>
  )
}
