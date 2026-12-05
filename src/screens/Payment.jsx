import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Check, ChevronRight, Lock, QrCode, ShieldCheck, Smartphone, TrainFront, X } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { Screen, TopBar } from '../components/ui'
import LinePill from '../components/LinePill'
import { useTrip } from '../context/TripContext'
import { useLanguage } from '../i18n/LanguageContext'

const METHODS = [
  { id: 'gpay', name: 'Google Pay', note: 'UPI · instant', color: '#4285F4', glyph: 'G' },
  { id: 'phonepe', name: 'PhonePe', note: 'UPI · instant', color: '#5F259F', glyph: '₹' },
  { id: 'paytm', name: 'Paytm', note: 'UPI · instant', color: '#00BAF2', glyph: 'P' },
  { id: 'other', name: 'Other UPI Apps', note: 'Any UPI ID', color: '#C9A227', icon: Smartphone },
]

export default function Payment() {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const { view, loading, error, refresh, setPaid, resetJourney } = useTrip()
  const [method, setMethod] = useState('gpay')
  const [processing, setProcessing] = useState(false)
  const [success, setSuccess] = useState(false)
  const [showQr, setShowQr] = useState(false)

  const total = view?.fare?.total ?? 0
  const tickets = view?.tickets || []

  const pay = () => {
    if (processing || !view) return
    setProcessing(true)
    window.setTimeout(() => {
      setProcessing(false)
      setSuccess(true)
      setPaid(true)
    }, 1300)
  }

  return (
    <Screen className="relative">
      <TopBar
        title={t('Payment Summary')}
        backTo="/results"
        subtitle={`${t('Order')} MS-2412 · ${tickets.length} ${t('tickets')}`}
        right={<span className="grid h-9 w-9 place-items-center rounded-full border border-[#4B1537]/12 bg-[#FFF9EF]/80 text-[#4B1537]"><Lock size={15} /></span>}
      />

      {loading && !view ? (
        <div className="flex flex-1 items-center justify-center">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-[#C9A227]/40 border-t-[#4B1537]" />
        </div>
      ) : !view ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
          <p className="text-[12px] font-semibold text-[#2E1B24]">{error || t('No route found between those stations.')}</p>
          <button onClick={refresh} className="btn-primary !w-auto !px-5 !py-2 !text-[11px]">{t('Retry')}</button>
        </div>
      ) : (
        <>
          <div className="screen-body px-4 pb-28">
            <div className="card fade-up overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#C9A227]/30 bg-[#F9EDD9] px-4 py-2">
                <span className="label-caps !text-[8px]">{t('Fare summary')}</span>
                <span className="text-[9px] font-semibold text-[#8A6E5E]">{t('1 rider')}</span>
              </div>
              <div className="p-4">
                {tickets.map((ticket, i) => (
                  <div key={`${ticket.operator}-${i}`}>
                    {i > 0 && (
                      <div className="my-3 flex items-center gap-2">
                        <span className="h-px flex-1 bg-[#E7D2B3]" />
                        <span className="rounded-full bg-[#F1E4F7] px-2 py-0.5 text-[8px] font-bold text-[#5B1478]">{tickets.length} {t('TICKETS')}</span>
                        <span className="h-px flex-1 bg-[#E7D2B3]" />
                      </div>
                    )}
                    <div className="flex items-center gap-3">
                      <span
                        className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border"
                        style={{ background: `${ticket.color || '#F1E4F7'}22`, borderColor: `${ticket.color || '#7B1FA2'}55`, color: '#5B1478' }}
                      >
                        <TrainFront size={18} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-[12.5px] font-bold text-[#2E1B24]">{ticket.operatorName}</div>
                        <div className="mt-0.5"><LinePill line={ticket.line} /></div>
                      </div>
                      <div className="text-right">
                        <div className="text-[14px] font-bold text-[#2E1B24]">₹{ticket.fare ?? '—'}</div>
                        <div className="max-w-[100px] truncate text-[8px] text-[#8A6E5E]">{ticket.fromName} → {ticket.toName}</div>
                      </div>
                    </div>
                  </div>
                ))}

                <div className="mt-4 flex items-end justify-between border-t border-dashed border-[#B99C86]/60 pt-3">
                  <div>
                    <div className="label-caps !text-[8px]">{t('Total fare')}</div>
                    <div className="text-[9px] text-[#8A6E5E]">{tickets.length > 1 ? t('Both operators · one payment') : t('One operator · one ticket')}</div>
                  </div>
                  <div className="font-display text-[30px] font-bold leading-none text-[#3D1030]">₹{total}</div>
                </div>
              </div>
            </div>

            <div className="fade-up delay-1 mt-3 flex items-center gap-2.5 rounded-2xl border border-[#2E7D32]/25 bg-[#EDF7EA] px-3.5 py-2.5">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#2E7D32] text-white">
                <Check size={13} strokeWidth={3} />
              </span>
              <div>
                <div className="text-[11px] font-bold text-[#1F5E24]">
                  {tickets.length > 1 ? t('Pay for both tickets in one go') : t('Pay for your ticket in one go')}
                </div>
                <div className="text-[9px] text-[#4D7A50]">{t('No second booking flow at District Court.')}</div>
              </div>
            </div>

            <div className="card fade-up delay-2 mt-3 p-4">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="label-caps !text-[8px]">{t('Choose payment method')}</h2>
                <span className="text-[8.5px] font-semibold text-[#2E7D32]">UPI</span>
              </div>
              <div className="space-y-1">
                {METHODS.map((m) => {
                  const Icon = m.icon
                  const active = method === m.id
                  return (
                    <button
                      key={m.id}
                      onClick={() => setMethod(m.id)}
                      className={`flex w-full items-center gap-3 rounded-xl border px-2.5 py-2 text-left transition ${
                        active ? 'border-[#7B1FA2]/40 bg-[#F8F0FA]' : 'border-transparent hover:bg-[#F9EDD9]'
                      }`}
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[13px] font-bold text-white" style={{ background: m.color }}>
                        {Icon ? <Icon size={15} /> : m.glyph}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[11.5px] font-semibold text-[#2E1B24]">{t(m.name)}</span>
                        <span className="block text-[8.5px] text-[#8A6E5E]">{t(m.note)}</span>
                      </span>
                      <span
                        className={`grid place-items-center rounded-full border-2 ${active ? 'border-[#7B1FA2] bg-[#7B1FA2]' : 'border-[#C9B6A2]'}`}
                        style={{ height: 18, width: 18 }}
                      >
                        {active && <Check size={10} strokeWidth={3.5} className="text-white" />}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <button onClick={() => setShowQr(true)} className="card fade-up delay-3 mt-3 flex w-full items-center gap-3 px-3.5 py-3 text-left">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#F4E6D1] text-[#4B1537]">
                <QrCode size={17} />
              </span>
              <span className="flex-1">
                <span className="block text-[11px] font-bold text-[#2E1B24]">{t('Scan & Pay with UPI QR')}</span>
                <span className="block text-[8.5px] text-[#8A6E5E]">{t('Show this QR to pay from any UPI app')}</span>
              </span>
              <ChevronRight size={15} className="text-[#A68B78]" />
            </button>

            <div className="mt-4 flex items-center justify-center gap-1.5 text-[8.5px] text-[#8A6E5E]">
              <ShieldCheck size={12} className="text-[#2E7D32]" />
              {t('Secure · Demo payment · no real money is charged')}
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 z-30 border-t border-[#C9A227]/40 bg-[#F7E8D0]/95 px-4 pb-4 pt-3 backdrop-blur">
            <button onClick={pay} disabled={processing || !view} className="btn-primary !py-3">
              {processing ? (
                <>
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#F7E8D0]/40 border-t-[#F7E8D0]" />
                  {t('Processing payment…')}
                </>
              ) : (
                <>
                  {t('Pay ₹{n} · Get {n2} Tickets', { n: total, n2: tickets.length })}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
            <p className="mt-1.5 text-center text-[8.5px] text-[#8A6E5E]">
              {tickets.map((x) => `${x.operatorName} ₹${x.fare ?? '—'}`).join(' + ')}
            </p>
          </div>

          {showQr && (
            <div className="absolute inset-0 z-[85] flex items-center justify-center bg-[#2E1B24]/55 p-5 backdrop-blur-sm">
              <div className="card w-full p-5 text-center fade-up">
                <div className="flex items-start justify-between">
                  <div className="text-left">
                    <div className="label-caps !text-[8px]">{t('UPI QR')}</div>
                    <h3 className="font-display text-[20px] font-bold text-[#3D1030]">{t('Scan & Pay ₹{n}', { n: total })}</h3>
                  </div>
                  <button onClick={() => setShowQr(false)} aria-label={t('Close')} className="grid h-8 w-8 place-items-center rounded-full bg-[#F4E6D1] text-[#6B4B58]">
                    <X size={15} />
                  </button>
                </div>
                <div className="mx-auto mt-3 w-fit rounded-2xl border border-[#E7D2B3] bg-white p-3 shadow-sm">
                  <QRCodeSVG
                    value={`upi://pay?pa=metro@saathi&pn=Metro%20Saathi&am=${total}&cu=INR&tn=Metro%20Saathi%20demo`}
                    size={176}
                    fgColor="#3D1030"
                    bgColor="#FFFFFF"
                    level="M"
                  />
                </div>
                <div className="mt-2 text-[10px] font-semibold text-[#2E1B24]">metro@saathi</div>
                <div className="text-[8.5px] text-[#8A6E5E]">{t('Google Pay · PhonePe · Paytm · any UPI app')}</div>
                <div className="mt-3 rounded-xl border border-[#C9A227]/35 bg-[#FBF1DF] px-3 py-2 text-[8.5px] text-[#7A5A49]">
                  {t('Demo QR only. This payment is simulated and no money is charged.')}
                </div>
                <button onClick={() => setShowQr(false)} className="btn-primary mt-3 !py-2.5 !text-[11px]">
                  {t('Done')}
                </button>
              </div>
            </div>
          )}

          {success && (
            <div className="absolute inset-0 z-[90] flex flex-col items-center justify-center overflow-y-auto bg-[#F7E8D0] px-6 py-8 text-center fade-up">
              {[...Array(10)].map((_, i) => (
                <span
                  key={i}
                  className="pointer-events-none absolute h-1.5 w-1.5 rounded-full"
                  style={{
                    top: `${18 + ((i * 37) % 45)}%`,
                    left: `${10 + ((i * 53) % 80)}%`,
                    background: ['#E91E63', '#7B1FA2', '#C9A227', '#00ACC1'][i % 4],
                    opacity: 0.6,
                  }}
                />
              ))}
              <div className="relative">
                <span className="absolute inset-0 rounded-full bg-[#2E7D32]/20 pulse-ring" />
                <div className="grid h-20 w-20 place-items-center rounded-full border-4 border-[#2E7D32]/20 bg-[#2E7D32] text-white shadow-[0_16px_34px_-16px_rgba(46,125,50,.8)]">
                  <Check size={38} strokeWidth={3} />
                </div>
              </div>
              <h2 className="mt-5 font-display text-[25px] font-bold text-[#3D1030]">{t('Payment successful')}</h2>
              <p className="mt-1 text-[11px] text-[#8A6E5E]">{t('₹{n} paid · {n2} tickets added to your wallet', { n: total, n2: tickets.length })}</p>

              <div className="card mt-5 w-full p-3 text-left">
                {tickets.map((ticket, i) => (
                  <div key={`${ticket.operator}-${i}`} className={`flex items-center justify-between ${i ? 'mt-1.5' : ''}`}>
                    <span className="text-[10.5px] font-semibold text-[#2E1B24]">{ticket.operatorName} · {ticket.lineName}</span>
                    <span className="text-[10.5px] font-bold">₹{ticket.fare ?? '—'}</span>
                  </div>
                ))}
                <div className="mt-2 flex items-center gap-1.5 border-t border-dashed border-[#B99C86]/60 pt-2 text-[8.5px] text-[#8A6E5E]">
                  <ShieldCheck size={11} className="text-[#2E7D32]" /> {t('Works offline · cached on this device')}
                </div>
              </div>

              <button onClick={() => navigate('/tickets')} className="btn-primary mt-4">
                {t('View my tickets')} <ArrowRight size={15} />
              </button>
              <button
                onClick={() => {
                  resetJourney()
                  navigate('/journey')
                }}
                className="btn-ghost mt-2 w-full !py-2.5 !text-[10.5px]"
              >
                {t('Start journey')} <ArrowRight size={14} />
              </button>
              <p className="mt-2 text-[8px] text-[#A68B78]">{t('DEMO payment · not a valid ticket')}</p>
            </div>
          )}
        </>
      )}
    </Screen>
  )
}
