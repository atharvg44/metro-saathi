import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import {
  Accessibility,
  ArrowUpDown,
  Baby,
  Check,
  ChevronDown,
  ChevronRight,
  Ear,
  LifeBuoy,
  Phone,
  Volume2,
  VolumeX,
} from 'lucide-react'
import LinePill from '../components/LinePill'
import { IconButton, Screen, TopBar } from '../components/ui'
import { speak } from '../lib/speech'
import { useTrip } from '../context/TripContext'
import { useLanguage } from '../i18n/LanguageContext'
import { LINES } from '../data/metroData'

const NEEDS = [
  { id: 'wheelchair', label: 'Wheelchair', icon: Accessibility },
  { id: 'lift', label: 'Lift help', icon: ArrowUpDown },
  { id: 'child', label: 'With a child', icon: Baby },
  { id: 'read', label: 'Cannot read', icon: Ear },
]

const VOICE = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' }

export default function Staff() {
  const navigate = useNavigate()
  const { t, lang } = useLanguage()
  const { view, stations, stationLabel, flash, stepFree, setStepFree } = useTrip()
  const [needs, setNeeds] = useState(['wheelchair'])
  const [expanded, setExpanded] = useState(false)

  const toId = view?.toId || 'L1_MAHATMA_PHULE_MANDAI'
  const apiTo = stations[toId]
  const enName = apiTo?.name?.en || view?.toName || 'Mandai'
  const mrName = apiTo?.name?.mr || view?.toName || 'मंडई'
  const current = view?.transferName || view?.fromName || 'District Court'
  const needLine = view?.lines?.[1] || view?.lines?.[0] || 'L1'
  const towards = view?.lastRide ? stationLabel(view.lastRide.towards) : 'Swargate'
  const lineName = t(LINES[needLine]?.name || needLine)

  const toggle = (id) => setNeeds((n) => (n.includes(id) ? n.filter((x) => x !== id) : [...n, id]))

  const readAloud = () => {
    const text = `मला ${mrName}ला जायचे आहे. कृपया मार्गदर्शन करा. ${t('I need')}: ${mrName}, ${towards}.`
    speak(text, VOICE[lang] || 'mr-IN')
    flash(t('Reading the help card aloud…'))
  }

  return (
    <Screen>
      <TopBar
        title={t('Show to Staff')}
        backTo="/journey"
        subtitle={t('Full-screen help card · 3 languages')}
        right={
          <IconButton label={t('Read aloud')} onClick={readAloud}>
            <Volume2 size={16} />
          </IconButton>
        }
      />

      <div className="screen-body px-4 pb-5">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between bg-[linear-gradient(100deg,#4B1537,#6D1B4E)] px-4 py-2">
            <span className="text-[8px] font-bold uppercase tracking-[0.16em] text-[#F3DFA9]">{t('Please help me · कृपया मदत करा')}</span>
            <span className="text-[8px] font-bold text-[#F3DFA9]">मेट्रो सोबती</span>
          </div>

          <div className="p-4">
            <div className="rounded-2xl border border-[#C9A227]/45 bg-[linear-gradient(150deg,#FBF1DF,#F7E4C6)] px-3.5 py-3">
              <p className="dev text-[17px] font-bold leading-snug text-[#3D1030]">
                मला {mrName}ला जायचे आहे. कृपया मार्गदर्शन करा.
              </p>
              <p className="dev mt-1 text-[13px] leading-snug text-[#5B4350]">
                मुझे {mrName} जाना है। कृपया मार्गदर्शन करें।
              </p>
              <p className="mt-1.5 text-[11px] font-medium italic text-[#6B4B58]">
                I need to go to {enName}. Please guide me.
              </p>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-[#C9A227]/40 bg-[#FFF9EF] p-2.5">
                <div className="label-caps !text-[7px]">{t('Current station')}</div>
                <div className="mt-0.5 truncate text-[12px] font-bold text-[#2E1B24]">{current}</div>
                <div className="mt-1"><LinePill line={view?.lines?.[0] || 'L3'} /></div>
              </div>
              <div className="rounded-xl border border-[#C9A227]/40 bg-[#FFF9EF] p-2.5">
                <div className="label-caps !text-[7px]">{t('I need')}</div>
                <div className="mt-0.5 truncate text-[11px] font-bold leading-snug text-[#2E1B24]">{lineName}</div>
                <div className="truncate text-[9px] text-[#6B4B58]">{t('towards')} {towards}</div>
              </div>
            </div>

            <div className="mt-2.5 flex items-center gap-3 rounded-xl border border-[#C9A227]/40 bg-white p-2.5">
              <div className="shrink-0 rounded-lg border border-[#E7D2B3] bg-white p-1.5">
                <QRCodeSVG value="METRO-SAATHI-STAFF-MANDAI-DEMO" size={88} fgColor="#3D1030" bgColor="#FFFFFF" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-bold text-[#2E1B24]">{t('Scan for my trip & tickets')}</div>
                <div className="mt-0.5 text-[8.5px] leading-snug text-[#8A6E5E]">
                  {t('Staff can see my route, the next platform and both demo QR tickets.')}
                </div>
                <div className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#FBF1DF] px-2 py-0.5 text-[8px] font-bold text-[#8A5A16]">
                  {t('Demo QR · not a valid ticket')}
                </div>
              </div>
            </div>

            <div className="mt-2.5">
              <div className="label-caps !text-[7px]">{t('I may need')}</div>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {NEEDS.map(({ id, label, icon: Icon }) => {
                  const active = needs.includes(id)
                  return (
                    <button
                      key={id}
                      onClick={() => toggle(id)}
                      className={`flex items-center gap-1 rounded-full border px-2 py-1 text-[8.5px] font-semibold transition ${
                        active ? 'border-[#0F766E] bg-[#E6F4F1] text-[#0F766E]' : 'border-[#C9A227]/40 bg-[#FFF9EF] text-[#7A5A49]'
                      }`}
                    >
                      <Icon size={10} /> {t(label)} {active && <Check size={9} />}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button onClick={readAloud} className="btn-primary !py-2.5 !text-[10.5px]">
            <Volume2 size={14} /> {t('Read aloud')}
          </button>
          <button onClick={() => setExpanded((v) => !v)} className="btn-ghost !py-2.5 !text-[10.5px]">
            {t('Help options')} <ChevronDown size={13} className={expanded ? 'rotate-180 transition' : 'transition'} />
          </button>
        </div>

        {expanded && (
          <div className="card mt-2 p-3 fade-up">
            <div className="flex items-center justify-between py-1.5">
              <div className="flex items-center gap-2">
                <Accessibility size={14} className="text-[#0F766E]" />
                <div>
                  <div className="text-[10.5px] font-bold text-[#2E1B24]">{t('Step-free route')}</div>
                  <div className="text-[8.5px] text-[#8A6E5E]">{t('Lifts only from here')}</div>
                </div>
              </div>
              <button
                onClick={() => setStepFree(!stepFree)}
                className={`rounded-full px-2.5 py-1 text-[8.5px] font-bold ${stepFree ? 'bg-[#0F766E] text-white' : 'border border-[#0F766E]/40 text-[#0F766E]'}`}
              >
                {stepFree ? t('On') : t('Turn on')}
              </button>
            </div>
            <a href="tel:18002705501" className="mt-1 flex items-center justify-between rounded-xl border border-[#C9A227]/40 bg-[#FBF1DF] px-2.5 py-2">
              <span className="flex items-center gap-2">
                <Phone size={13} className="text-[#8A5A16]" />
                <span>
                  <span className="block text-[10px] font-bold text-[#2E1B24]">{t('Call Metro helpline')}</span>
                  <span className="block text-[8.5px] text-[#8A6E5E]">1800 270 5501 · {t('toll free')}</span>
                </span>
              </span>
              <ChevronRight size={14} className="text-[#8A5A16]" />
            </a>
            <button
              onClick={() => {
                const text = 'Please help this rider find the lift to the Purple Line platform.'
                speak(text, 'en-IN')
                flash(t('Reading in English…'))
              }}
              className="mt-1 flex w-full items-center gap-2 rounded-xl border border-[#C9A227]/40 bg-[#FBF1DF] px-2.5 py-2 text-left"
            >
              <VolumeX size={13} className="text-[#8A5A16]" />
              <span>
                <span className="block text-[10px] font-bold text-[#2E1B24]">{t('Speak in English to staff')}</span>
                <span className="block text-[8.5px] text-[#8A6E5E]">{t('"Please help me find the lift."')}</span>
              </span>
            </button>
          </div>
        )}

        <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#C9A227]/35 bg-[#FBF1DF] px-3 py-2.5">
          <LifeBuoy size={14} className="mt-0.5 shrink-0 text-[#8A5A16]" />
          <p className="text-[9px] leading-relaxed text-[#7A5A49]">
            {t('Turn your phone around and hand it to any station staff member. This card works offline and needs no app.')}
          </p>
        </div>

        <button onClick={() => navigate('/journey')} className="btn-ghost mt-2.5 w-full !py-2.5 !text-[10.5px]">
          {t('Back to live journey')}
        </button>
      </div>
    </Screen>
  )
}
