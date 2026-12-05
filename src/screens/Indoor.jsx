import { useNavigate } from 'react-router-dom'
import { Accessibility, ArrowRight, Camera, Info, LifeBuoy, Navigation, ShieldCheck } from 'lucide-react'
import StationPlan, { IndoorLegend } from '../components/StationPlan'
import { Screen, TopBar, Toggle } from '../components/ui'
import { STEP_FREE_COPY } from '../data/indoor'
import { useTrip } from '../context/TripContext'
import { useLanguage } from '../i18n/LanguageContext'

export default function Indoor() {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const { stepFree, setStepFree, stationLabel, view } = useTrip()
  const copy = stepFree ? STEP_FREE_COPY.stepFree : STEP_FREE_COPY.normal
  const title = view?.transferName || stationLabel('MM_DISTRICT_COURT', 'District Court')

  return (
    <Screen>
      <TopBar
        title={title}
        backTo="/journey"
        subtitle={t('Interchange · Pink → Purple · 150 m')}
        right={
          <span className="flex items-center gap-1 rounded-full border border-[#C9A227]/40 bg-[#FBF1DF] px-2.5 py-1 text-[8.5px] font-bold text-[#7A5A49]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#E91E63]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#7B1FA2]" />
            {t('Interchange')}
          </span>
        }
      />

      <div className="screen-body px-4 pb-5">
        <div className="card flex items-center justify-between px-3.5 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className={`grid h-9 w-9 place-items-center rounded-full ${stepFree ? 'bg-[#0F766E] text-white' : 'bg-[#F2E3CD] text-[#7A5A49]'}`}>
              <Accessibility size={17} />
            </span>
            <div>
              <div className="text-[11.5px] font-bold text-[#2E1B24]">{t('Step-free route')}</div>
              <div className="text-[8.5px] text-[#8A6E5E]">
                {stepFree ? t('Lifts and ramps only · extra time added') : t('Using escalators · switch for lifts')}
              </div>
            </div>
          </div>
          <Toggle checked={stepFree} onChange={setStepFree} label={t('Step-free route')} />
        </div>

        <StationPlan stepFree={stepFree} className="mt-3" />

        <div className="card mt-3 overflow-hidden">
          <div className="flex items-start gap-2.5 p-3.5">
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${stepFree ? 'bg-[#E6F4F1] text-[#0F766E]' : 'bg-[#F5E7F9] text-[#7B1FA2]'}`}>
              <Navigation size={17} />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-[12.5px] font-bold leading-snug text-[#2E1B24]">{t(copy.title)}</h2>
              <p className="mt-0.5 text-[9.5px] leading-relaxed text-[#8A6E5E]">{t(copy.detail)}</p>
              <div className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-[#C9A227]/40 bg-[#FBF1DF] px-2 py-0.5 text-[8.5px] font-bold text-[#7A5A49]">
                {t(copy.meta)}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-1 border-t border-[#C9A227]/30 bg-[#FCF5E8] p-2">
            {copy.steps.map((s, i) => (
              <div key={s} className="rounded-lg border border-[#E7D2B3] bg-[#FFF9EF] px-1.5 py-1.5 text-center">
                <div className="mx-auto grid h-4 w-4 place-items-center rounded-full bg-[#4B1537] text-[7.5px] font-bold text-[#F7E8D0]">{i + 1}</div>
                <div className="mt-1 text-[7.5px] font-semibold leading-tight text-[#6B4B58]">{t(s)}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="card mt-3 p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="label-caps !text-[8px]">{t('Station map key')}</h2>
            <span className="text-[8px] font-semibold text-[#8A6E5E]">{t('Simplified plan')}</span>
          </div>
          <IndoorLegend />
        </div>

        <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#C9A227]/35 bg-[#FBF1DF] px-3 py-2.5">
          {stepFree ? <ShieldCheck size={14} className="mt-0.5 shrink-0 text-[#0F766E]" /> : <Info size={14} className="mt-0.5 shrink-0 text-[#8A5A16]" />}
          <p className="text-[9px] leading-relaxed text-[#7A5A49]">
            {stepFree
              ? t('Lift information is available for District Court. Lift 3 connects the Pink platform to the concourse, Lift 1 connects the concourse to the Purple platform.')
              : t('This is a simplified simulation of the interchange, not an official plan. Always follow the station signs and staff.')}
          </p>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button onClick={() => navigate('/lost')} className="btn-ghost !py-2.5 !text-[10.5px]">
            <Camera size={14} /> {t('Lost? Camera')}
          </button>
          <button onClick={() => navigate('/staff')} className="btn-ghost !py-2.5 !text-[10.5px]">
            <LifeBuoy size={14} /> {t('Show to staff')}
          </button>
        </div>

        <button onClick={() => navigate('/journey')} className="btn-primary mt-2.5 !py-2.5 !text-[11px]">
          {t('Back to live journey')} <ArrowRight size={14} />
        </button>
      </div>
    </Screen>
  )
}
