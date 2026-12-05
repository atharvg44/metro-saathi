import Peacock from './Peacock'
import { Bell, Globe2 } from 'lucide-react'
import { IconButton } from './ui'
import { useLanguage, LANG_LABEL } from '../i18n/LanguageContext'

export default function AppHeader({ onBell, onLanguage, compact = false }) {
  const { lang, t } = useLanguage()
  return (
    <header className="relative z-30 flex items-center justify-between px-5 pb-2 pt-1">
      <div className="flex items-center gap-2.5">
        <Peacock className={compact ? 'h-9 w-9' : 'h-11 w-11'} />
        <div className="leading-none">
          <div className={`font-display font-bold tracking-tight text-[#3D1030] ${compact ? 'text-[20px]' : 'text-[22px]'}`}>
            Metro Saathi
          </div>
          <div className="mt-1 text-[8.5px] font-semibold uppercase tracking-[0.13em] text-[#8A6E5E]">
            {t('Pune Metro')} · {t('Journey Companion')}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          onClick={onLanguage}
          aria-label="Change language"
          className="flex h-9 items-center gap-1 rounded-full border border-[#4B1537]/15 bg-[#FFF9EF]/80 px-2.5 text-[9.5px] font-bold text-[#4B1537]"
        >
          <Globe2 size={13} />
          {LANG_LABEL[lang] || 'EN'}
        </button>
        <IconButton label="Notifications" onClick={onBell}>
          <Bell size={17} />
        </IconButton>
      </div>
    </header>
  )
}
