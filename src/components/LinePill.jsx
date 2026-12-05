import { LINES } from '../data/metroData'
import { useLanguage } from '../i18n/LanguageContext'

export default function LinePill({ line, direction, className = '' }) {
  const { t } = useLanguage()
  const l = LINES[line]
  if (!l) return null
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-semibold ${className}`}
      style={{ background: l.soft, color: l.text, borderColor: `${l.color}44` }}
    >
      <span className="line-dot !h-2 !w-2" style={{ background: l.color }} />
      {t(l.name)}
      {direction && <span className="font-medium opacity-70">· {direction}</span>}
    </span>
  )
}

export function LineDot({ line, size = 9 }) {
  const l = LINES[line]
  return <span className="inline-block rounded-full" style={{ width: size, height: size, background: l?.color }} />
}
