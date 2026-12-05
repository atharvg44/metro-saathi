import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeftRight, ArrowRight, Clock3, Download, QrCode, ShieldCheck, WifiOff } from 'lucide-react'
import TicketQR from '../components/TicketQR'
import LinePill from '../components/LinePill'
import { IconButton, Screen, TopBar } from '../components/ui'
import { RECENT_TRIPS } from '../data/metroData'
import { useTrip } from '../context/TripContext'
import { useLanguage } from '../i18n/LanguageContext'

export default function Tickets() {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const { view, loading, error, refresh, activeTicket, setActiveTicket, flash, resetJourney } = useTrip()
  const [tab, setTab] = useState('active')

  const tickets = view?.tickets || []
  const ordered = activeTicket === 0 ? tickets : [...tickets].reverse()

  return (
    <Screen>
      <TopBar
        title={t('My Tickets')}
        backTo="/"
        subtitle={`${tickets.length} ${t('active')} · ${t('offline ready')}`}
        right={
          <IconButton label={t('Save tickets offline')} onClick={() => flash(t('Tickets saved for offline use'))}>
            <Download size={16} />
          </IconButton>
        }
      />

      <div className="px-4">
        <div className="flex rounded-full border border-[#C9A227]/40 bg-[#F2E3CD] p-1">
          {[
            { id: 'active', label: t('Active') },
            { id: 'past', label: t('Past') },
          ].map((x) => (
            <button
              key={x.id}
              onClick={() => setTab(x.id)}
              className={`flex-1 rounded-full py-1.5 text-[11px] font-bold transition ${
                tab === x.id ? 'bg-[#4B1537] text-[#F7E8D0] shadow' : 'text-[#7A5A49]'
              }`}
            >
              {x.label} {x.id === 'active' && tickets.length > 0 && <span className="ml-1 rounded-full bg-[#F7E8D0]/20 px-1.5 py-0.5 text-[8px]">{tickets.length}</span>}
            </button>
          ))}
        </div>

        <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-[#C9A227]/30 bg-[#FBF1DF] px-3 py-2">
          <WifiOff size={13} className="text-[#8A5A16]" />
          <p className="text-[9px] font-medium text-[#7A5A49]">
            <span className="font-bold text-[#5B3A12]">{t('Offline ready.')}</span> {t('Both QRs are cached on this device.')}
          </p>
        </div>
      </div>

      <div className="screen-body mt-2 px-4 pb-5">
        {tab === 'active' ? (
          loading && !view ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
              <span className="h-8 w-8 animate-spin rounded-full border-2 border-[#C9A227]/40 border-t-[#4B1537]" />
              <p className="text-[11px] text-[#8A6E5E]">{t('Loading tickets…')}</p>
            </div>
          ) : !view ? (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <p className="text-[11px] font-semibold text-[#2E1B24]">{error || t('No tickets yet. Plan a trip to buy one.')}</p>
              <button onClick={refresh} className="btn-primary !w-auto !px-5 !py-2 !text-[10px]">{t('Retry')}</button>
              <button onClick={() => navigate('/')} className="text-[10px] font-semibold text-[#7B1FA2]">{t('Plan a trip')}</button>
            </div>
          ) : (
            <>
              <div className="mb-2 flex items-center justify-between">
                <span className="label-caps !text-[8px]">{t('Gate-ready ticket')}</span>
                <span className="flex items-center gap-1 text-[9px] font-semibold text-[#2E7D32]">
                  <ShieldCheck size={11} /> {t('Valid today')}
                </span>
              </div>

              <div className="space-y-3">
                {ordered.map((ticket, i) => (
                  <div key={`${ticket.operator}-${ticket.line}-${i}`} className="ticket-in" style={{ animationDelay: `${i * 0.08}s` }}>
                    <div className="mb-1 flex items-center justify-between px-1">
                      <span className="text-[8.5px] font-bold uppercase tracking-wide text-[#8A6E5E]">
                        {i === 0 ? t('Use this first') : t('Next at interchange')}
                      </span>
                      <LinePill line={ticket.line} />
                    </div>
                    <TicketQR
                      line={ticket.line}
                      from={ticket.fromName}
                      to={ticket.toName}
                      fare={ticket.fare}
                      validTill={ticket.validTill}
                      useAt={`${ticket.fromName} · ${t('Entry')}`}
                      active={i === 0}
                    />
                  </div>
                ))}
              </div>

              {tickets.length > 1 && (
                <button
                  onClick={() => {
                    setActiveTicket(activeTicket === 0 ? 1 : 0)
                    flash(t('Switched to the other ticket'))
                  }}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#7B1FA2]/25 bg-[#F5EAF8] py-2.5 text-[10.5px] font-bold text-[#5B1478]"
                >
                  <ArrowLeftRight size={14} /> {t('Switch ticket')}
                </button>
              )}

              <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#7B1FA2]/15 bg-[#F8F0FA] px-3 py-2.5">
                <QrCode size={14} className="mt-0.5 shrink-0 text-[#7B1FA2]" />
                <p className="text-[9px] leading-relaxed text-[#6B4B58]">
                  {t('At the gate, show the highlighted QR. At District Court the wallet automatically brings forward your Purple Line ticket. Demo tickets are not valid for travel.')}
                </p>
              </div>

              <button
                onClick={() => {
                  resetJourney()
                  navigate('/journey')
                }}
                className="btn-primary mt-3 !py-3"
              >
                {t('Start journey')} <ArrowRight size={15} />
              </button>
            </>
          )
        ) : (
          <div className="space-y-2.5">
            {RECENT_TRIPS.map((trip) => (
              <div key={trip.id} className="card flex items-center gap-3 p-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#F2E3CD] text-[#6B4B58]">
                  <Clock3 size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[11.5px] font-bold text-[#2E1B24]">
                    {trip.from} → {trip.to}
                  </div>
                  <div className="text-[8.5px] text-[#8A6E5E]">{trip.when} · {trip.minutes} {t('min')}</div>
                </div>
                <div className="text-right">
                  <div className="text-[12px] font-bold text-[#3D1030]">₹{trip.fare}</div>
                  <LinePill line={trip.line} className="!px-1.5 !py-0.5 !text-[8px]" />
                </div>
              </div>
            ))}
            <button onClick={() => navigate('/profile')} className="w-full py-2 text-[9.5px] font-semibold text-[#7B1FA2]">
              {t('View all trips in Trips & Profile →')}
            </button>
          </div>
        )}
      </div>
    </Screen>
  )
}
