import Peacock from '../components/Peacock'
import StatusBar from '../components/StatusBar'
import { LotusRule } from '../components/ui'
import { LANGS } from './translations'
import { useLanguage } from './LanguageContext'

export default function LanguageGate() {
  const { setLang } = useLanguage()

  return (
    <div className="stage">
      <div className="poster-frame" />
      <Peacock className="poster-corner left-[-70px] bottom-[-50px]" />
      <Peacock className="poster-corner right-[-60px] top-[-40px] rotate-180" />
      <div className="phone-shell">
        <div className="phone-screen">
          <div className="phone-island" />
          <StatusBar />
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 pb-7 pt-3">
            <div className="flex flex-col items-center text-center">
              <Peacock className="h-20 w-20" />
              <h1 className="mt-2 font-display text-[30px] font-bold leading-none text-[#3D1030]">Metro Saathi</h1>
              <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#8A6E5E]">
                Pune Metro Journey Companion
              </p>
            </div>

            <LotusRule className="mt-5" />

            <div className="mt-6 text-center">
              <h2 className="font-display text-[23px] font-bold text-[#3D1030]">Choose your language</h2>
              <p className="dev mt-1 text-[11px] font-semibold text-[#7B1FA2]">अपनी भाषा चुनें · तुमची भाषा निवडा</p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#8A6E5E]">
                Your Pune Metro companion in your language.
              </p>
            </div>

            <div className="mt-4 space-y-2.5">
              {LANGS.map((l, i) => (
                <button
                  key={l.code}
                  onClick={() => setLang(l.code)}
                  className="card group flex w-full items-center gap-3 px-4 py-3.5 text-left transition active:scale-[0.99]"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[linear-gradient(145deg,#7B1FA2,#4B1537)] font-display text-[17px] font-bold text-[#F3DFA9]">
                    {l.code === 'en' ? 'A' : l.code === 'hi' ? 'अ' : 'म'}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-bold text-[#2E1B24]">{l.native}</span>
                    <span className="block text-[9px] text-[#8A6E5E]">{l.label} · {l.sample}</span>
                  </span>
                  <span className="grid h-7 w-7 place-items-center rounded-full border border-[#C9A227]/40 bg-[#FBF1DF] text-[#C9A227] transition group-hover:bg-[#4B1537] group-hover:text-[#F7E8D0]">
                    →
                  </span>
                </button>
              ))}
            </div>

            <p className="mt-5 text-center text-[8.5px] leading-relaxed text-[#A68B78]">
              You can change this anytime from the home screen.
            </p>
            <div className="mt-auto pt-5 text-center">
              <p className="font-display text-[10px] italic text-[#9A7C63]">Travel Smart. Travel Pune.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
