import { useNavigate } from 'react-router-dom'
import {
  ArrowLeftRight,
  ArrowRight,
  Bike,
  Car,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Footprints,
  Info,
  MapPin,
  Share2,
  TrainFront,
} from 'lucide-react'
import LinePill from '../components/LinePill'
import { IconButton, Screen, TopBar } from '../components/ui'
import { LINES } from '../data/metroData'
import { useTrip } from '../context/TripContext'
import { useLanguage } from '../i18n/LanguageContext'
import { fallbackCabs } from '../lib/trip'

const icons = { walk: Footprints, ride: TrainFront, transfer: ArrowLeftRight, arrive: MapPin }

function stepColor(step) {
  if (step.kind === 'ride') return LINES[step.line]?.color || '#7B1FA2'
  if (step.kind === 'transfer') return '#C9A227'
  if (step.kind === 'arrive') return '#2E7D32'
  return '#B08A6E'
}

export default function Results() {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const { view, loading, error, refresh, flash } = useTrip()

  return (
    <Screen>
      <TopBar
        title={t('Journey Results')}
        backTo="/"
        subtitle={t('1 rider · today, 8:47 AM')}
        right={
          <IconButton label={t('Share trip')} onClick={() => flash(t('Trip link copied'))}>
            <Share2 size={16} />
          </IconButton>
        }
      />

      {loading && !view ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
          <span className="h-9 w-9 animate-spin rounded-full border-2 border-[#C9A227]/40 border-t-[#4B1537]" />
          <p className="text-[12px] font-semibold text-[#8A6E5E]">{t('Planning…')}</p>
        </div>
      ) : !view ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
          <Info size={26} className="text-[#B0124B]" />
          <p className="text-[12px] font-semibold text-[#2E1B24]">{error || t('No route found between those stations.')}</p>
          <button onClick={refresh} className="btn-primary !w-auto !px-5 !py-2 !text-[11px]">{t('Retry')}</button>
          <button onClick={() => navigate('/')} className="text-[10px] font-semibold text-[#7B1FA2]">{t('Change stations')}</button>
        </div>
      ) : (
        <>
          <div className="screen-body px-4 pb-28">
            <div className="card fade-up overflow-hidden">
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="label-caps !text-[8px]">{view.fromName}</div>
                    <div className="truncate font-display text-[21px] font-bold leading-tight text-[#3D1030]">{view.toName}</div>
                    <div className="mt-0.5 text-[9.5px] text-[#8A6E5E]">
                      {view.via ? `${t('via')} ${view.via}` : t('Pune Metro')} · {view.tickets.length} {t('tickets')}
                    </div>
                  </div>
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#C9A227]/50 bg-[#FBF1DF]">
                    <TrainFront size={20} className="text-[#4B1537]" />
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {view.lines.map((line, i) => (
                    <span key={line} className="flex items-center gap-1.5">
                      {i > 0 && <ArrowRight size={12} className="text-[#A68B78]" />}
                      <LinePill line={line} />
                    </span>
                  ))}
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  <div className="rounded-xl border border-[#C9A227]/35 bg-[#FFFDF7] px-2 py-2 text-center">
                    <Clock3 size={14} className="mx-auto text-[#4B1537]" />
                    <div className="mt-0.5 text-[15px] font-bold leading-tight text-[#2E1B24]">{view.minutes} {t('min')}</div>
                    <div className="text-[8px] font-semibold uppercase tracking-wide text-[#8A6E5E]">{t('Total time')}</div>
                  </div>
                  <div className="rounded-xl border border-[#C9A227]/35 bg-[#FFFDF7] px-2 py-2 text-center">
                    <span className="mx-auto block font-display text-[14px] font-bold leading-none text-[#4B1537]">₹</span>
                    <div className="mt-0.5 text-[15px] font-bold leading-tight text-[#2E1B24]">{view.fare.total ?? '—'}</div>
                    <div className="text-[8px] font-semibold uppercase tracking-wide text-[#8A6E5E]">{t('Total fare')}</div>
                  </div>
                  <div className="rounded-xl border border-[#C9A227]/35 bg-[#FFFDF7] px-2 py-2 text-center">
                    <span className="mx-auto block text-[15px] font-bold leading-none text-[#4B1537]">▣</span>
                    <div className="mt-0.5 text-[15px] font-bold leading-tight text-[#2E1B24]">{view.tickets.length}</div>
                    <div className="text-[8px] font-semibold uppercase tracking-wide text-[#8A6E5E]">{t('Tickets')}</div>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-[#C9A227]/30 bg-[#F9EDD9] px-4 py-2">
                <span className="text-[9px] font-semibold text-[#7A5A49]">
                  {view.tickets.length > 1 ? t('Pay once · both operators') : t('One operator · one ticket')}
                </span>
                <span className="text-[9px] font-bold text-[#2E7D32]">{t('Save ₹6 vs auto')}</span>
              </div>
            </div>

            <div className="card fade-up delay-1 mt-3 px-4 pb-1 pt-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="label-caps !text-[8.5px]">{t('Your journey')}</h2>
                <span className="text-[9px] font-semibold text-[#2E7D32]">{t('Fastest')}</span>
              </div>

              {view.steps.map((step, i) => {
                const next = view.steps[i + 1]
                const Icon = icons[step.kind] || MapPin
                const color = stepColor(step)
                return (
                  <div key={`${step.kind}-${i}`} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border bg-[#FFFDF7]" style={{ borderColor: `${color}66`, color }}>
                        <Icon size={14} strokeWidth={2.2} />
                      </span>
                      {i < view.steps.length - 1 && (
                        <span
                          className="my-1 w-[2.5px] flex-1 rounded-full"
                          style={{
                            background: step.kind === 'transfer' ? 'repeating-linear-gradient(to bottom,#C9A227 0 4px,transparent 4px 8px)' : `${color}66`,
                            minHeight: 28,
                          }}
                        />
                      )}
                    </div>
                    <div className={`min-w-0 flex-1 ${i < view.steps.length - 1 ? 'pb-4' : ''}`}>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[12.5px] font-bold leading-snug text-[#2E1B24]">{step.title}</h3>
                        {step.kind === 'ride' && <LinePill line={step.line} className="!shrink-0 !px-1.5 !py-0.5 !text-[8px]" />}
                      </div>
                      <p className="mt-0.5 text-[10px] leading-snug text-[#8A6E5E]">{step.detail}</p>
                      {step.platform && (
                        <span className="mt-1.5 inline-block rounded-md border border-[#C9A227]/40 bg-[#FBF1DF] px-2 py-0.5 text-[8.5px] font-semibold text-[#7A5A49]">
                          {step.platform}
                        </span>
                      )}
                      {step.meta && <span className="ml-2 text-[8.5px] font-semibold text-[#A68B78]">{step.meta}</span>}
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="fade-up delay-2 mt-3 rounded-2xl border border-[#7B1FA2]/20 bg-[#F5EAF8] p-3.5">
              <div className="flex gap-2">
                <Info size={15} className="mt-0.5 shrink-0 text-[#7B1FA2]" />
                <div>
                  <div className="text-[11px] font-bold text-[#5B1478]">
                    {view.transfer ? `${t('1 interchange')} · ${view.tickets.length} ${t('tickets')} · ${t('1 payment')}` : `${view.tickets.length} ${t('tickets')} · ${t('1 payment')}`}
                  </div>
                  <p className="mt-1 text-[9.5px] leading-relaxed text-[#6B4B58]">
                    {view.transfer
                      ? t('Pink Line is run by Puneri Metro. At District Court, follow the Purple Line signs down to the underground platform. Metro Saathi keeps your second ticket ready.')
                      : t('One operator, one ticket. Show the QR at the gate.')}
                  </p>
                </div>
              </div>
            </div>

            <div className="fade-up delay-3 mt-3 flex items-center justify-between rounded-2xl border border-[#C9A227]/35 bg-[#FFF9EF] px-4 py-3">
              <div>
                <div className="text-[9px] font-semibold uppercase tracking-wide text-[#8A6E5E]">{t('Fare split')}</div>
                <div className="mt-0.5 text-[11px] font-semibold text-[#2E1B24]">
                  {view.fare.parts.map((p) => `${p.label} ₹${p.amount ?? '—'}`).join(' + ')}
                </div>
              </div>
              <div className="font-display text-[22px] font-bold text-[#3D1030]">₹{view.fare.total ?? '—'}</div>
            </div>

            <div className="fade-up delay-4 mt-3 card p-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5">
                    <Car size={14} className="text-[#8A5A16]" />
                    <h2 className="text-[11.5px] font-bold text-[#2E1B24]">
                      {view.place && view.place !== view.toName
                        ? t('Last mile to {place}', { place: view.place })
                        : t('Last mile from {station}', { station: view.toName })}
                    </h2>
                  </div>
                  <p className="mt-0.5 text-[8.5px] text-[#8A6E5E]">{t('Book a cab to your final stop')}</p>
                </div>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {(view.cabs?.length ? view.cabs : fallbackCabs(view.place || view.toName)).map((cab) => (
                  <button
                    key={cab.id}
                    onClick={() => window.open(cab.link, '_blank', 'noopener,noreferrer')}
                    className="rounded-xl border border-[#C9A227]/35 bg-[#FFFDF7] px-2 py-2 text-left transition active:scale-[0.98]"
                  >
                    <span className="flex items-center gap-1 text-[10px] font-bold text-[#2E1B24]">
                      {cab.id === 'rapido' ? <Bike size={11} /> : <Car size={11} />} {cab.name}
                      <ExternalLink size={8} className="ml-auto text-[#A68B78]" />
                    </span>
                    <span className="mt-0.5 block text-[12px] font-bold text-[#3D1030]">₹{cab.price}</span>
                    <span className="block text-[7.5px] text-[#8A6E5E]">{t('Est. {m} min', { m: cab.eta })}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 z-30 border-t border-[#C9A227]/40 bg-[#F7E8D0]/95 px-4 pb-4 pt-3 backdrop-blur">
            <button onClick={() => navigate('/pay')} className="btn-primary !py-3">
              {t('Proceed to Payment')}
              <ArrowRight size={16} />
            </button>
            <p className="mt-1.5 text-center text-[8.5px] text-[#8A6E5E]">{t('One UPI payment · two operator tickets')}</p>
          </div>
        </>
      )}
    </Screen>
  )
}
