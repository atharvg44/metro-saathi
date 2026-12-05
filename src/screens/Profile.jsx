import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Accessibility,
  Bookmark,
  ChevronRight,
  Download,
  HelpCircle,
  Languages,
  Settings,
  Sparkles,
  TrainFront,
} from 'lucide-react'
import LinePill from '../components/LinePill'
import LanguageSheet from '../i18n/LanguageSheet'
import { IconButton, Screen, TopBar, Toggle } from '../components/ui'
import { RECENT_TRIPS, STATIONS } from '../data/metroData'
import { useTrip } from '../context/TripContext'
import { useLanguage } from '../i18n/LanguageContext'
import { LANGS } from '../i18n/translations'

const BARS = [38, 54, 30, 68, 44, 60, 78, 48, 64, 72, 56, 88]

export default function Profile() {
  const navigate = useNavigate()
  const { t, lang } = useLanguage()
  const { stepFree, setStepFree, flash, stationLabel } = useTrip()
  const [langOpen, setLangOpen] = useState(false)
  const currentLang = LANGS.find((l) => l.code === lang)?.native || 'English'

  return (
    <Screen className="relative">
      <TopBar
        title={t('My Profile')}
        backTo="/"
        subtitle={t('Trips, spend & accessibility')}
        right={
          <IconButton label={t('Settings')} onClick={() => flash(t('Settings are demo-only for now'))}>
            <Settings size={16} />
          </IconButton>
        }
      />

      <div className="screen-body px-4 pb-5">
        <div className="card fade-up flex items-center gap-3 p-3.5">
          <div className="relative grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[linear-gradient(145deg,#7B1FA2,#4B1537)] font-display text-[22px] font-bold text-[#F3DFA9] ring-2 ring-[#C9A227] ring-offset-2 ring-offset-[#FFF9EF]">
            AK
            <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full border-2 border-[#FFF9EF] bg-[#2E7D32] text-white">
              <Sparkles size={9} />
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-display text-[18px] font-bold leading-tight text-[#3D1030]">Aryan Kettkar</div>
            <div className="text-[9px] text-[#8A6E5E]">{t('VIT Pune · Traveller since 2026')}</div>
            <div className="mt-1 flex gap-1">
              <LinePill line="L3" className="!px-1.5 !py-0.5 !text-[7.5px]" />
              <LinePill line="L1" className="!px-1.5 !py-0.5 !text-[7.5px]" />
            </div>
          </div>
          <ChevronRight size={16} className="text-[#A68B78]" />
        </div>

        <div className="fade-up delay-1 relative mt-3 overflow-hidden rounded-[22px] border border-[#C9A227]/40 bg-[linear-gradient(145deg,#5B1478,#4B1537_60%,#3A0F2B)] p-4 text-[#FFF9EF] shadow-[0_18px_34px_-22px_rgba(75,21,55,.9)]">
          <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#E7CE8C]/10 blur-lg" />
          <div className="flex items-start justify-between">
            <div>
              <div className="text-[8px] font-bold uppercase tracking-[0.16em] text-[#E7CE8C]">{t('This month')}</div>
              <div className="mt-1 font-display text-[30px] font-bold leading-none">₹480</div>
              <div className="mt-0.5 text-[9.5px] text-[#F7E8D0]/75">{t('spent across {n} trips', { n: 12 })}</div>
            </div>
            <span className="rounded-full border border-[#E7CE8C]/40 bg-white/10 px-2 py-1 text-[8px] font-bold text-[#F3DFA9]">{t('{n} trips', { n: 12 })}</span>
          </div>

          <div className="mt-4 flex h-[52px] items-end gap-1.5">
            {BARS.map((h, i) => (
              <div key={i} className="flex-1 rounded-t-sm" style={{ height: `${h}%`, background: i === BARS.length - 1 ? '#F3DFA9' : 'rgba(247,232,208,.35)' }} />
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-white/15 pt-2 text-[8px] text-[#F7E8D0]/65">
            <span>01 Nov</span>
            <span className="text-[#F3DFA9]">{t('NCMC estimate: save ₹{n}', { n: 62 })}</span>
            <span>30 Nov</span>
          </div>
        </div>

        <div className="card fade-up delay-2 mt-3 p-3.5">
          <div className="flex items-center justify-between">
            <h2 className="label-caps !text-[8px]">{t('Recent journeys')}</h2>
            <button onClick={() => navigate('/tickets')} className="text-[9px] font-bold text-[#7B1FA2]">{t('See all →')}</button>
          </div>
          <div className="mt-1 divide-y divide-[#E7D2B3]/70">
            {RECENT_TRIPS.map((trip) => {
              const fromId = STATIONS.find((s) => s.name === trip.from)?.id
              const toId = STATIONS.find((s) => s.name === trip.to)?.id
              return (
                <button key={trip.id} onClick={() => navigate('/results')} className="flex w-full items-center gap-2.5 py-2.5 text-left">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#F2E3CD] text-[#4B1537]">
                    <TrainFront size={14} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[10.5px] font-bold text-[#2E1B24]">
                      {stationLabel(fromId, trip.from)} → {stationLabel(toId, trip.to)}
                    </span>
                    <span className="block text-[8px] text-[#8A6E5E]">{trip.when} · {trip.minutes} {t('min')}</span>
                  </span>
                  <span className="text-[11px] font-bold text-[#3D1030]">₹{trip.fare}</span>
                  <LinePill line={trip.line} className="!px-1.5 !py-0.5 !text-[7.5px]" />
                </button>
              )
            })}
          </div>
        </div>

        <div className="card fade-up delay-3 mt-3 overflow-hidden">
          <button onClick={() => navigate('/results')} className="flex w-full items-center gap-2.5 px-3.5 py-3 text-left">
            <Bookmark size={15} className="text-[#7B1FA2]" />
            <span className="flex-1">
              <span className="block text-[11px] font-bold text-[#2E1B24]">{t('Saved routes')}</span>
              <span className="block text-[8.5px] text-[#8A6E5E]">{t('Home ↔ Office · 2 saved')}</span>
            </span>
            <ChevronRight size={15} className="text-[#A68B78]" />
          </button>
          <div className="h-px bg-[#E7D2B3]/70" />
          <div className="flex items-center gap-2.5 px-3.5 py-3">
            <Accessibility size={15} className="text-[#0F766E]" />
            <span className="flex-1">
              <span className="block text-[11px] font-bold text-[#2E1B24]">{t('Accessibility settings')}</span>
              <span className="block text-[8.5px] text-[#8A6E5E]">{t('Step-free routes, lifts only')}</span>
            </span>
            <Toggle checked={stepFree} onChange={setStepFree} label={t('Step-free route')} />
          </div>
          <div className="h-px bg-[#E7D2B3]/70" />
          <button onClick={() => setLangOpen(true)} className="flex w-full items-center gap-2.5 px-3.5 py-3 text-left">
            <Languages size={15} className="text-[#B0124B]" />
            <span className="flex-1">
              <span className="block text-[11px] font-bold text-[#2E1B24]">{t('App language')}</span>
              <span className="block text-[8.5px] text-[#8A6E5E]">{t('English · हिंदी · मराठी')}</span>
            </span>
            <span className="rounded-full bg-[#F2E3CD] px-2 py-0.5 text-[8px] font-bold text-[#6B4B58]">{currentLang}</span>
          </button>
          <div className="h-px bg-[#E7D2B3]/70" />
          <button onClick={() => flash(t('Receipt downloaded (demo PDF)'))} className="flex w-full items-center gap-2.5 px-3.5 py-3 text-left">
            <Download size={15} className="text-[#8A5A16]" />
            <span className="flex-1">
              <span className="block text-[11px] font-bold text-[#2E1B24]">{t('Expense receipts')}</span>
              <span className="block text-[8.5px] text-[#8A6E5E]">{t('Combined PDF for reimbursement')}</span>
            </span>
            <ChevronRight size={15} className="text-[#A68B78]" />
          </button>
        </div>

        <button onClick={() => navigate('/staff')} className="card mt-3 flex w-full items-center gap-2.5 px-3.5 py-3 text-left">
          <HelpCircle size={15} className="text-[#8A5A16]" />
          <span className="flex-1">
            <span className="block text-[11px] font-bold text-[#2E1B24]">{t('Help & support')}</span>
            <span className="block text-[8.5px] text-[#8A6E5E]">{t('Helpline, station staff, show-to-staff card')}</span>
          </span>
          <ChevronRight size={15} className="text-[#A68B78]" />
        </button>

        <p className="mt-4 text-center text-[8px] text-[#A68B78]">
          {t('Metro Saathi · Demo build · Pune Metro is run by Maha Metro & Puneri Metro')}
        </p>
      </div>

      <LanguageSheet open={langOpen} onClose={() => setLangOpen(false)} />
    </Screen>
  )
}
