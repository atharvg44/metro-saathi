import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeftRight,
  ArrowRight,
  ChevronRight,
  Clock3,
  LocateFixed,
  Map as MapIcon,
  Mic,
  Route,
  Search,
  Sparkles,
  TriangleAlert,
} from 'lucide-react'
import AppHeader from '../components/AppHeader'
import MiniRoute from '../components/MiniRoute'
import PickerSheet from '../components/PickerSheet'
import LanguageSheet from '../i18n/LanguageSheet'
import { LotusRule, Screen } from '../components/ui'
import { useTrip } from '../context/TripContext'
import { useLanguage } from '../i18n/LanguageContext'

export default function Home() {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const { from, to, setFrom, setTo, swap, flash, view, loading, error, stationLabel } = useTrip()
  const [picker, setPicker] = useState(null)
  const [langOpen, setLangOpen] = useState(false)
  const [query, setQuery] = useState('')

  const pick = (station) => {
    if (picker === 'from') {
      setFrom({ id: station.id, name: station.name })
      flash(`${t('From')} · ${stationLabel(station.id, station.name)}`)
    } else {
      setTo({ id: station.id, name: station.name })
      flash(`${t('To')} · ${stationLabel(station.id, station.name)}`)
    }
  }

  const ask = (e) => {
    e?.preventDefault()
    const q = query.trim()
    navigate(q ? `/ask?q=${encodeURIComponent(q)}` : '/ask')
  }

  return (
    <Screen className="relative">
      <AppHeader
        onBell={() => flash(t('No new alerts · you are all set'))}
        onLanguage={() => setLangOpen(true)}
      />

      <div className="screen-body px-5 pb-5">
        <div className="fade-up">
          <h1 className="font-display text-[25px] font-bold leading-tight text-[#3D1030]">{t('Namaskar, Aryan!')}</h1>
          <p className="mt-0.5 text-[11.5px] text-[#8A6E5E]">{t("Let's plan your journey today.")}</p>
        </div>

        <form onSubmit={ask} className="card fade-up delay-1 mt-3 flex w-full items-center gap-2.5 px-3.5 py-2.5">
          <Search size={17} className="shrink-0 text-[#7A5A49]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('Where do you want to go?')}
            className="min-w-0 flex-1 bg-transparent py-1 text-[12.5px] text-[#2E1B24] outline-none placeholder:text-[#A68B78]"
          />
          <button type="button" onClick={() => navigate('/ask')} aria-label={t('Voice input')} className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#F4E6D1] text-[#7A5A49]">
            <Mic size={13} />
          </button>
          <button type="submit" aria-label={t('Ask Saathi AI')} className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#4B1537] text-[#F7E8D0]">
            <ArrowRight size={14} />
          </button>
        </form>

        <div className="card fade-up delay-2 relative mt-3 overflow-hidden">
          <button onClick={() => setPicker('from')} className="flex w-full items-center gap-3 px-4 py-3 pr-16 text-left">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#7B1FA2] ring-4 ring-[#7B1FA2]/10" />
            <span className="min-w-0 flex-1">
              <span className="label-caps block !text-[8px]">{t('From')}</span>
              <span className="block truncate text-[13.5px] font-semibold text-[#2E1B24]">{stationLabel(from.id, from.name)}</span>
            </span>
          </button>
          <div className="gold-rule mx-4" />
          <button onClick={() => setPicker('to')} className="flex w-full items-center gap-3 px-4 py-3 pr-16 text-left">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#E91E63] ring-4 ring-[#E91E63]/10" />
            <span className="min-w-0 flex-1">
              <span className="label-caps block !text-[8px]">{t('To')}</span>
              <span className="block truncate text-[13.5px] font-semibold text-[#2E1B24]">{stationLabel(to.id, to.name)}</span>
            </span>
          </button>
          <button
            onClick={swap}
            aria-label={t('Swap from and to')}
            className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-[#7B1FA2]/25 bg-[#F5EAF8] text-[#7B1FA2] transition active:scale-90"
          >
            <ArrowLeftRight size={15} />
          </button>
        </div>

        <div className="fade-up delay-2 mt-2 min-h-[30px]">
          {loading ? (
            <div className="flex items-center gap-2 rounded-xl border border-[#C9A227]/30 bg-[#FBF1DF] px-3 py-2 text-[9.5px] font-semibold text-[#8A6E5E]">
              <span className="h-3 w-3 animate-spin rounded-full border-2 border-[#C9A227]/40 border-t-[#4B1537]" />
              {t('Planning…')}
            </div>
          ) : error ? (
            <div className="rounded-xl border border-[#B0124B]/25 bg-[#FCE7EF] px-3 py-2 text-[9.5px] font-semibold text-[#B0124B]">{error}</div>
          ) : view ? (
            <button onClick={() => navigate('/results')} className="flex w-full items-center gap-2 rounded-xl border border-[#C9A227]/40 bg-[#FFF9EF] px-3 py-2 text-left transition active:scale-[0.99]">
              <Clock3 size={13} className="text-[#4B1537]" />
              <span className="text-[10px] font-bold text-[#2E1B24]">
                {view.minutes} {t('min')} · ₹{view.fare.total ?? '—'} · {view.tickets.length} {t('tickets')}
              </span>
              <span className="ml-auto flex items-center gap-1 text-[9px] font-bold text-[#7B1FA2]">
                {t('View route')} <ChevronRight size={12} />
              </span>
            </button>
          ) : null}
        </div>

        <button
          onClick={() => {
            setFrom({ id: 'L3_HINJAWADI_PHASE_I', name: 'Hinjewadi Ph I' })
            flash(t('Location set · Hinjewadi Ph I'))
          }}
          className="btn-primary fade-up delay-2 mt-2.5 !py-2.5 !text-[12.5px]"
        >
          <LocateFixed size={15} />
          {t('Use My Location')}
        </button>

        <div className="fade-up delay-3 mt-3 grid grid-cols-3 gap-2">
          {[
            { label: t('Search Route'), icon: Route, bg: '#F5E7F9', fg: '#7B1FA2', to: '/results' },
            { label: t('Select on Map'), icon: MapIcon, bg: '#E7F5F7', fg: '#00838F', to: '/map' },
            { label: t('Ask Saathi AI'), icon: Sparkles, bg: '#FCE7EF', fg: '#B0124B', to: '/ask' },
          ].map(({ label, icon: Icon, bg, fg, to }) => (
            <button key={label} onClick={() => navigate(to)} className="card flex flex-col items-center gap-1.5 px-1 py-3 transition active:scale-[0.98]">
              <span className="grid h-10 w-10 place-items-center rounded-full" style={{ background: bg, color: fg }}>
                <Icon size={18} strokeWidth={2.1} />
              </span>
              <span className="text-center text-[10px] font-bold leading-tight text-[#4B1537]">{label}</span>
            </button>
          ))}
        </div>

        <div className="card fade-up delay-4 mt-3 overflow-hidden">
          <div className="flex items-end justify-between px-3.5 pt-3">
            <div>
              <div className="label-caps !text-[8px]">{t('Pune Metro')}</div>
              <div className="text-[13px] font-bold leading-tight text-[#3D1030]">{t('Network at a glance')}</div>
            </div>
            <button onClick={() => navigate('/map')} className="text-[10px] font-bold text-[#7B1FA2]">
              {t('Full map →')}
            </button>
          </div>
          <button onClick={() => navigate('/map')} className="mt-1 block h-[132px] w-full overflow-hidden">
            <MiniRoute className="h-full w-full" />
          </button>
          <button
            onClick={() => navigate('/lost')}
            className="m-2 flex w-[calc(100%-16px)] items-center gap-2 rounded-xl border border-[#C9A227]/50 bg-[linear-gradient(100deg,#FBE7C6,#F7D9A8)] px-3 py-2 text-left"
          >
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#C9A227]/25 text-[#8A5A16]">
              <TriangleAlert size={13} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[10.5px] font-bold text-[#5B3A12]">{t('Lost? Show Me Assistance')}</span>
              <span className="block text-[8.5px] text-[#8A6A3A]">{t('Point your camera at any signboard')}</span>
            </span>
            <ChevronRight size={14} className="text-[#8A5A16]" />
          </button>
        </div>

        <LotusRule className="mt-4" />
        <p className="mt-2 text-center font-display text-[10.5px] italic text-[#9A7C63]">
          {t('Travel Smart. Travel Pune.')} · {t('Your Metro Journey, Our Maharashtrian Pride')}
        </p>
      </div>

      <PickerSheet
        open={!!picker}
        onClose={() => setPicker(null)}
        title={picker === 'from' ? t('Choose starting station') : t('Choose destination')}
        onPick={pick}
        currentId={picker === 'from' ? from.id : to.id}
      />

      <LanguageSheet open={langOpen} onClose={() => setLangOpen(false)} />
    </Screen>
  )
}
