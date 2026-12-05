import { Check, Globe2, X } from 'lucide-react'
import { LANGS } from './translations'
import { useLanguage } from './LanguageContext'

export default function LanguageSheet({ open, onClose }) {
  const { lang, setLang, t } = useLanguage()
  if (!open) return null
  return (
    <div className="absolute inset-0 z-[75] flex flex-col justify-end">
      <button aria-label="Close language sheet" className="absolute inset-0 bg-[#2E1B24]/45 backdrop-blur-[2px]" onClick={onClose} />
      <div className="sheet-up relative mx-2 mb-2 overflow-hidden rounded-[26px] border border-[#C9A227]/50 bg-[#FFF9EF] shadow-[0_-20px_60px_-20px_rgba(45,12,30,.6)]">
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-[#D8C2A6]" />
        <div className="flex items-center justify-between px-5 pt-3">
          <div className="flex items-center gap-2">
            <Globe2 size={17} className="text-[#7B1FA2]" />
            <h3 className="font-display text-[19px] font-bold text-[#3D1030]">{t('App language')}</h3>
          </div>
          <button onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-full bg-[#F4E6D1] text-[#6B4B58]">
            <X size={15} />
          </button>
        </div>
        <div className="mt-2 px-3 pb-4">
          {LANGS.map((l) => (
            <button
              key={l.code}
              onClick={() => {
                setLang(l.code)
                onClose()
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                lang === l.code ? 'bg-[#F5EAF8]' : 'hover:bg-[#F9EDD9]'
              }`}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#F2E3CD] font-display text-[15px] font-bold text-[#4B1537]">
                {l.code === 'en' ? 'A' : l.code === 'hi' ? 'अ' : 'म'}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-bold text-[#2E1B24]">{l.native}</span>
                <span className="block text-[8.5px] text-[#8A6E5E]">{l.label} · {l.sample}</span>
              </span>
              {lang === l.code && (
                <span className="grid h-6 w-6 place-items-center rounded-full bg-[#4B1537] text-[#F7E8D0]">
                  <Check size={13} strokeWidth={3} />
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
