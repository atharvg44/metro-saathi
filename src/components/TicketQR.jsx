import { QRCodeSVG } from 'qrcode.react'
import { LINES } from '../data/metroData'
import Peacock from './Peacock'
import LinePill from './LinePill'
import { TrainFront } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'

export default function TicketQR({ line, from, to, fare, validTill, useAt, active = false }) {
  const { t } = useLanguage()
  const l = LINES[line]
  const value = `METRO-SAATHI-DEMO|${line}|${from}|${to}|${fare}|${validTill}`
  return (
    <article
      className={`relative overflow-hidden rounded-[22px] border p-4 transition ${
        active ? 'ring-2 ring-[#C9A227] ring-offset-2 ring-offset-[#F7E8D0]' : ''
      }`}
      style={{
        background: `linear-gradient(155deg, ${l.soft} 0%, #FFF9EF 55%, ${l.soft} 100%)`,
        borderColor: `${l.color}55`,
        boxShadow: '0 14px 26px -20px rgba(75,21,55,.55)',
      }}
    >
      <div className="pointer-events-none absolute -right-8 -top-8 h-36 w-36 rounded-full opacity-[0.07]" style={{ background: l.color, filter: 'blur(2px)' }} />
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl border" style={{ background: `${l.color}18`, borderColor: `${l.color}44`, color: l.text }}>
            <TrainFront size={18} />
          </span>
          <div>
            <div className="text-[13px] font-bold leading-tight text-[#2E1B24]">{t(l.operator)}</div>
            <div className="text-[10px] font-semibold" style={{ color: l.text }}>
              {t(l.name)} · {t(l.short)}
            </div>
          </div>
        </div>
        <span className="rounded-full bg-[#2E7D32]/10 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-[#2E7D32]">{t('Valid')}</span>
      </div>

      <div className="mt-3 flex items-center gap-2 text-[12px] font-semibold text-[#2E1B24]">
        <span className="truncate">{from}</span>
        <span className="text-[#B08A6E]">→</span>
        <span className="truncate">{to}</span>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <div className="relative shrink-0 overflow-hidden rounded-xl border border-[#E7D2B3] bg-white p-2 shadow-sm">
          <QRCodeSVG value={value} size={104} bgColor="#FFFFFF" fgColor="#3D1030" level="M" />
          <span className="pointer-events-none absolute inset-0 grid place-items-center text-[19px] font-black tracking-[0.2em] text-[#B0124B]/40" style={{ transform: 'rotate(-28deg)' }}>
            DEMO
          </span>
          <Peacock className="pointer-events-none absolute left-1 top-1 h-4 w-4 opacity-30" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[9.5px] font-semibold uppercase tracking-wide text-[#8A6E5E]">{t('Valid till')}</div>
          <div className="text-[13px] font-bold text-[#2E1B24]">{validTill}</div>
          <div className="mt-2 text-[9.5px] font-semibold uppercase tracking-wide text-[#8A6E5E]">{t('Use at')}</div>
          <div className="text-[11px] font-semibold leading-snug text-[#4B1537]">{useAt}</div>
        </div>
        <div className="text-right">
          <div className="text-[9px] font-semibold uppercase tracking-wide text-[#8A6E5E]">{t('Fare')}</div>
          <div className="font-display text-[22px] font-bold text-[#3D1030]">₹{fare}</div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-dashed border-[#B99C86]/60 pt-2.5">
        <LinePill line={line} />
        <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#B0124B]/70">{t('Demo · not a valid ticket')}</span>
      </div>
    </article>
  )
}
