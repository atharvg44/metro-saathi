import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Accessibility,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  DoorOpen,
  Headphones,
  HeartPulse,
  Info,
  LifeBuoy,
  MapPin,
  Phone,
  RotateCcw,
  ShieldCheck,
  Siren,
  TrainFront,
  X,
} from 'lucide-react'
import BasementPlan from '../components/BasementPlan'
import LinePill from '../components/LinePill'
import { Screen, TopBar, Toggle } from '../components/ui'
import { DC_LEVELS, buildBasementRoute } from '../data/districtCourtFloors'
import { LINES } from '../data/metroData'
import { useTrip } from '../context/TripContext'
import { useLanguage } from '../i18n/LanguageContext'

const MODE_META = {
  transfer: { label: 'Transfer', icon: TrainFront, color: '#7B1FA2' },
  staff: { label: 'Station staff', icon: Headphones, color: '#0E7490' },
  lift: { label: 'Lift / step-free', icon: Accessibility, color: '#0F766E' },
  exit: { label: 'Exit', icon: DoorOpen, color: '#8A5A16' },
  medical: { label: 'Medical', icon: HeartPulse, color: '#B0124B' },
  emergency: { label: 'Emergency', icon: Siren, color: '#B91C1C' },
  lost: { label: 'I am lost', icon: LifeBuoy, color: '#7B1FA2' },
  helpline: { label: 'Helpline', icon: Phone, color: '#0F766E' },
}

const HELP_TILES = ['staff', 'lift', 'exit', 'medical', 'emergency', 'lost', 'helpline']

export default function Station() {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const {
    view,
    stationLabel,
    stepFree,
    setStepFree,
    flash,
    continueAfterTransfer,
    setActiveTicket,
  } = useTrip()

  const fromLine = view?.transferFromLine
  const toLine = view?.transferToLine
  const usesPurple = [fromLine, toLine].includes('L1')
  const transferOut = !!(view?.transfer && fromLine === 'L1' && toLine !== 'L1')
  const purpleRide = [view?.firstRide, view?.lastRide].find((r) => r?.lineId === 'L1')
  const direction = purpleRide?.towards === 'L1_SWARGATE' ? 'Swargate' : 'PCMC'
  const initialLevel = view?.transfer && !usesPurple ? 'ELEV' : 'UG'

  const [level, setLevel] = useState(initialLevel)
  const [mode, setMode] = useState(transferOut ? 'lift' : 'transfer')
  const [currentId, setCurrentId] = useState(stepFree ? 'l2' : 'e2')
  const [stepIndex, setStepIndex] = useState(0)
  const [helpOpen, setHelpOpen] = useState(false)
  const [showExits, setShowExits] = useState(false)

  useEffect(() => {
    setLevel(initialLevel)
    setMode(transferOut ? 'lift' : 'transfer')
    setStepIndex(0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view?.transferFromLine, view?.transferToLine, view?.fromId, view?.toId])

  const route = useMemo(
    () => buildBasementRoute({ mode, currentId, stepFree, direction, t }),
    [mode, currentId, stepFree, direction, t],
  )

  useEffect(() => {
    setStepIndex(0)
  }, [mode, currentId, direction])

  const steps = route.steps
  const safeStep = Math.min(stepIndex, Math.max(0, steps.length - 1))
  const step = steps[safeStep]
  const isLast = steps.length > 0 && safeStep >= steps.length - 1
  const activeLevel = DC_LEVELS.find((l) => l.id === level) || DC_LEVELS[0]
  const modeMeta = MODE_META[mode] || MODE_META.transfer
  const ModeIcon = modeMeta.icon

  const pickNode = (node) => {
    if (!node) return
    if (node.kind === 'board') {
      flash(t('This is the boarding point'))
      return
    }
    setCurrentId(node.id)
    setStepIndex(0)
    flash(`${t('You are here')} · ${nodeLabelText(node)}`)
  }

  const nodeLabelText = (node) => {
    if (!node) return ''
    if (node.kind === 'lift') return `${t('Lift')} ${node.code}`
    if (node.kind === 'escalator') return `${t('Escalator')} ${node.code}`
    if (node.kind === 'stairs') return `${t('Stairs')} ${node.code}`
    if (node.kind === 'call') return t('Staff call point')
    if (node.kind === 'medical') return t('Medical point')
    if (node.kind === 'exit') return `${t('Emergency exit')} ${node.code}`
    if (node.kind === 'board') return t('Board towards {direction}', { direction: node.direction })
    return node.label || node.id
  }

  const openHelp = (nextMode) => {
    setMode(nextMode)
    if (nextMode === 'lift') setStepFree(true)
    if (nextMode === 'exit' || nextMode === 'emergency') setShowExits(true)
    setStepIndex(0)
    setHelpOpen(false)
    flash(`${t('Routing to')} ${t(MODE_META[nextMode].label)}`)
  }

  const finish = () => {
    if (mode === 'transfer' && view?.transfer) {
      if (view.tickets.length > 1) setActiveTicket(1)
      continueAfterTransfer()
      navigate('/journey')
    } else if (mode === 'transfer') {
      navigate('/journey')
    } else {
      setMode(transferOut ? 'lift' : 'transfer')
      setStepIndex(0)
    }
  }

  const retry = () => {
    setStepIndex(0)
    setMode(transferOut ? 'lift' : 'transfer')
    setCurrentId(stepFree ? 'l2' : 'e2')
  }

  return (
    <Screen className="relative">
      <TopBar
        title={t('District Court · Indoor')}
        backTo="/"
        subtitle={`${t(activeLevel.label)} · ${view?.toName || t('station explorer')}`}
        right={
          <button onClick={() => setHelpOpen(true)} className="flex items-center gap-1 rounded-full border border-[#C9A227]/40 bg-[#FFF9EF] px-2.5 py-1.5 text-[9px] font-bold text-[#4B1537]">
            <LifeBuoy size={12} /> {t('Need help?')}
          </button>
        }
      />

      <div className="screen-body px-4 pb-4">
        {/* Active trip */}
        <div className="card flex items-center gap-2.5 px-3 py-2">
          {view ? (
            <>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#F5EAF8] text-[#7B1FA2]">
                <TrainFront size={15} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[10.5px] font-bold text-[#2E1B24]">
                  {view.fromName} → {view.toName}
                </div>
                <div className="truncate text-[8.5px] text-[#8A6E5E]">
                  {view.transfer
                    ? `${t('Change at District Court')} · ${t('Pink platform')} → ${t('Basement')} → ${t('Purple platform')}`
                    : t('Station explorer · tap a help point')}
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                {view.lines.map((l) => (
                  <LinePill key={l} line={l} className="!px-1.5 !py-0.5 !text-[7.5px]" />
                ))}
              </div>
            </>
          ) : (
            <>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#F5EAF8] text-[#7B1FA2]"><MapPin size={15} /></span>
              <div>
                <div className="text-[10.5px] font-bold text-[#2E1B24]">{t('District Court')}</div>
                <div className="text-[8.5px] text-[#8A6E5E]">{t('Station explorer · tap a help point')}</div>
              </div>
            </>
          )}
        </div>

        {/* Level tabs */}
        <div className="mt-2 flex gap-1.5 overflow-x-auto no-scrollbar">
          {DC_LEVELS.map((l) => (
            <button
              key={l.id}
              onClick={() => setLevel(l.id)}
              className={`flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1.5 text-[9px] font-bold transition ${
                level === l.id ? 'border-[#4B1537] bg-[#4B1537] text-[#F7E8D0]' : 'border-[#C9A227]/40 bg-[#FFF9EF] text-[#6B4B58]'
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: l.color }} />
              {t(l.short)}
            </button>
          ))}
        </div>

        {level === 'UG' ? (
          <>
            {/* Getting here / level ladder */}
            <div className="mt-2 flex items-center gap-1.5 rounded-xl border border-[#C9A227]/35 bg-[#FBF1DF] px-2.5 py-1.5 text-[8px] font-semibold text-[#7A5A49]">
              <span className="rounded-full bg-[#E7D4F2] px-1.5 py-0.5">{t('Pink platform')}</span>
              <ChevronRight size={10} />
              <span className="rounded-full bg-[#F3E2C1] px-1.5 py-0.5">{t('Concourse')}</span>
              <ChevronRight size={10} />
              <span className="rounded-full bg-[#4B1537] px-1.5 py-0.5 text-[#F7E8D0]">{t('Basement')}</span>
              <span className="ml-auto text-[8px] font-medium text-[#A68B78]">{t('Level 3 → B1')}</span>
            </div>

            <BasementPlan
              route={route}
              stepIndex={safeStep}
              stepFree={stepFree}
              showExits={showExits}
              direction={direction}
              onNodeClick={pickNode}
              className="mt-2"
            />

            <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-[#C9A227]/35 bg-[#FFF9EF] px-2.5 py-2">
              <div className="flex items-center gap-2">
                <span className={`grid h-7 w-7 place-items-center rounded-full ${stepFree ? 'bg-[#0F766E] text-white' : 'bg-[#F2E3CD] text-[#7A5A49]'}`}>
                  <Accessibility size={14} />
                </span>
                <div>
                  <div className="text-[9.5px] font-bold text-[#2E1B24]">{t('Step-free route')}</div>
                  <div className="text-[7.5px] text-[#8A6E5E]">{stepFree ? t('Lifts only') : t('Escalator route')}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setHelpOpen(true)} className="flex items-center gap-1 rounded-full bg-[#4B1537] px-2.5 py-1.5 text-[8.5px] font-bold text-[#F7E8D0]">
                  <LifeBuoy size={11} /> {t('I need help')}
                </button>
                <Toggle checked={stepFree} onChange={setStepFree} label={t('Step-free route')} />
              </div>
            </div>

            <div className="mt-1.5 flex items-center justify-between px-1 text-[7.5px] font-semibold text-[#8A6E5E]">
              <span>{t('Tap a facility or help point')}</span>
              <button onClick={() => setShowExits((v) => !v)} className="flex items-center gap-1">
                <span className={`h-2 w-2 rounded-full ${showExits ? 'bg-[#B0124B]' : 'border border-[#B0124B]'}`} /> {t('Emergency exits')}
              </button>
            </div>

            {/* Step card — stays above the bottom nav */}
            <div className="sticky bottom-0 z-20 -mx-4 mt-2 border-t border-[#C9A227]/40 bg-[#F7E8D0]/95 px-4 pb-2 pt-2 backdrop-blur">
            {mode === 'helpline' ? (
              <div className="card p-3.5">
                <div className="flex items-center gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#E6F4F1] text-[#0F766E]"><Phone size={17} /></span>
                  <div>
                    <div className="text-[11px] font-bold text-[#2E1B24]">{t('Call Metro helpline')}</div>
                    <div className="text-[8.5px] text-[#8A6E5E]">1800 270 5501 · {t('toll free')}</div>
                  </div>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  <a href="tel:18002705501" className="btn-primary !py-2 !text-[10px]"><Phone size={13} /> {t('Call')}</a>
                  <button onClick={() => { setMode('transfer'); setStepIndex(0) }} className="btn-ghost !py-2 !text-[10px]">{t('Back to transfer')}</button>
                </div>
              </div>
            ) : (
              <div className="card p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="grid h-6 w-6 place-items-center rounded-lg" style={{ background: `${modeMeta.color}18`, color: modeMeta.color }}>
                        <ModeIcon size={12} />
                      </span>
                      <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#8A6E5E]">{t(modeMeta.label)}</span>
                      {stepFree && <span className="rounded-full bg-[#E6F4F1] px-1.5 py-0.5 text-[7px] font-bold text-[#0F766E]">{t('Step-free')}</span>}
                    </div>
                    <h2 className="mt-1 text-[12.5px] font-bold leading-snug text-[#2E1B24]">{step?.title}</h2>
                    <p className="mt-0.5 text-[9px] leading-snug text-[#8A6E5E]">{step?.detail}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-display text-[19px] font-bold leading-none text-[#3D1030]">{route.distanceM} m</div>
                    <div className="text-[8px] text-[#8A6E5E]">~{route.minutes} {t('min')}</div>
                  </div>
                </div>

                <div className="mt-2 flex items-center gap-1.5">
                  {steps.map((s, i) => (
                    <span key={i} className={`h-1.5 rounded-full transition-all ${i <= safeStep ? 'bg-[#C9A227]' : 'bg-[#E7D2B3]'}`} style={{ width: i === safeStep ? 22 : 8 }} />
                  ))}
                  <span className="ml-auto text-[8px] font-semibold text-[#A68B78]">
                    {safeStep + 1}/{steps.length}
                  </span>
                </div>

                <div className="mt-2 flex gap-1.5">
                  <button disabled={safeStep === 0} onClick={() => setStepIndex((s) => Math.max(0, s - 1))} className="btn-ghost !w-10 !px-0 !py-2 disabled:opacity-40">
                    <ChevronLeft size={15} />
                  </button>
                  {isLast ? (
                    <button onClick={finish} className="btn-primary !py-2 !text-[10.5px]">
                      {mode === 'transfer' ? t('Continue to Purple Line') : t('Done')} <ArrowRight size={13} />
                    </button>
                  ) : (
                    <button onClick={() => setStepIndex((s) => Math.min(steps.length - 1, s + 1))} className="btn-primary !py-2 !text-[10.5px]">
                      {t('Next step')} <ChevronRight size={13} />
                    </button>
                  )}
                  <button onClick={retry} aria-label={t('Start over')} className="btn-ghost !w-10 !px-0 !py-2">
                    <RotateCcw size={14} />
                  </button>
                </div>

                {(mode === 'staff' || mode === 'lost') && (
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    <button onClick={() => navigate('/staff')} className="flex items-center justify-center gap-1 rounded-xl border border-[#C9A227]/45 bg-[#FBF1DF] py-1.5 text-[8.5px] font-bold text-[#4B1537]">
                      <ShieldCheck size={11} /> {t('Show to staff')}
                    </button>
                    <a href="tel:18002705501" className="flex items-center justify-center gap-1 rounded-xl border border-[#C9A227]/45 bg-[#FBF1DF] py-1.5 text-[8.5px] font-bold text-[#4B1537]">
                      <Phone size={11} /> {t('Call helpline')}
                    </a>
                  </div>
                )}
                {mode === 'emergency' && (
                  <div className="mt-2 flex items-start gap-1.5 rounded-lg bg-[#FCE7EF] px-2 py-1.5 text-[8px] text-[#B0124B]">
                    <Siren size={11} className="mt-0.5 shrink-0" /> {t('Emergency only. Follow staff instructions and the red exit signs.')}
                  </div>
                )}
              </div>
            )}
            </div>
          </>
        ) : (
          <div className="card mt-3 p-4">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl" style={{ background: `${activeLevel.color}18`, color: activeLevel.color }}>
                <MapPin size={17} />
              </span>
              <div>
                <div className="text-[12px] font-bold text-[#2E1B24]">{t(activeLevel.label)}</div>
                <div className="text-[8.5px] text-[#8A6E5E]">{t(activeLevel.detail)}</div>
              </div>
            </div>
            <div className="mt-3 rounded-xl border border-dashed border-[#C9A227]/45 bg-[#FBF1DF] px-3 py-4 text-center">
              <Info size={16} className="mx-auto text-[#8A5A16]" />
              <div className="mt-1 text-[10px] font-bold text-[#5B3A12]">{t('Detailed floor plan coming next')}</div>
              <div className="mt-0.5 text-[8.5px] text-[#8A6A3A]">
                {t('Send this floor plan and the route will appear here.')}
              </div>
            </div>
            {view?.transfer && !usesPurple && level === 'ELEV' && (
              <div className="mt-2 rounded-lg bg-[#FCE7EF] px-2.5 py-2 text-[8.5px] leading-snug text-[#8A3A5A]">
                {t('Pink → Aqua uses the elevated level. The basement plan below is the Purple Line level.')}
              </div>
            )}
            <button onClick={() => setLevel('UG')} className="btn-primary mt-3 !py-2 !text-[10px]">
              {t('Open basement plan')} <ArrowRight size={13} />
            </button>
          </div>
        )}

        <p className="mt-3 flex items-center justify-center gap-1 text-center text-[7.5px] text-[#A68B78]">
          <Info size={9} /> {t('Simulation based on the station board. Follow on-site signs and staff.')}
        </p>
      </div>

      {helpOpen && (
        <div className="absolute inset-0 z-[75] flex flex-col justify-end">
          <button aria-label={t('Close')} className="absolute inset-0 bg-[#2E1B24]/45 backdrop-blur-[2px]" onClick={() => setHelpOpen(false)} />
          <div className="sheet-up relative mx-2 mb-2 overflow-hidden rounded-[26px] border border-[#C9A227]/50 bg-[#FFF9EF] shadow-[0_-20px_60px_-20px_rgba(45,12,30,.6)]">
            <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-[#D8C2A6]" />
            <div className="flex items-center justify-between px-5 pt-3">
              <div>
                <h3 className="font-display text-[19px] font-bold text-[#3D1030]">{t('What do you need?')}</h3>
                <p className="text-[8.5px] text-[#8A6E5E]">{t('Pick a help point and we will draw the path.')}</p>
              </div>
              <button onClick={() => setHelpOpen(false)} aria-label={t('Close')} className="grid h-8 w-8 place-items-center rounded-full bg-[#F4E6D1] text-[#6B4B58]">
                <X size={15} />
              </button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-1.5 px-3 pb-4">
              {HELP_TILES.map((id) => {
                const meta = MODE_META[id]
                const Icon = meta.icon
                return (
                  <button key={id} onClick={() => openHelp(id)} className="flex items-center gap-2 rounded-xl border border-[#C9A227]/40 bg-[#FFF9EF] px-2.5 py-2.5 text-left">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg" style={{ background: `${meta.color}15`, color: meta.color }}>
                      <Icon size={15} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[10px] font-bold text-[#2E1B24]">{t(meta.label)}</span>
                      <span className="block truncate text-[7.5px] text-[#8A6E5E]">
                        {id === 'staff' ? t('Call point on this floor') : id === 'lift' ? t('Step-free lift route') : id === 'exit' ? t('Nearest exit') : id === 'medical' ? t('Medical point') : id === 'emergency' ? t('Emergency exit') : id === 'lost' ? t('Call point + staff card') : t('1800 270 5501')}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
            {(mode !== 'transfer' || stepFree) && (
              <div className="border-t border-[#C9A227]/30 p-3">
                <button
                  onClick={() => {
                    setMode(transferOut ? 'lift' : 'transfer')
                    setStepIndex(0)
                    setHelpOpen(false)
                  }}
                  className="btn-ghost w-full !py-2 !text-[10px]"
                >
                  <TrainFront size={13} /> {t('Back to the transfer route')}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </Screen>
  )
}
