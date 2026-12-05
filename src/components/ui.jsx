import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export function Screen({ children, className = '' }) {
  return <div className={`flex h-full min-h-0 flex-col ${className}`}>{children}</div>
}

export function TopBar({ title, subtitle, right, dark = false, onBack, backTo = -1, className = '' }) {
  const navigate = useNavigate()
  return (
    <div className={`flex shrink-0 items-center gap-3 px-4 pb-3 pt-1 ${className}`}>
      <button
        onClick={() => (onBack ? onBack() : navigate(backTo))}
        aria-label="Back"
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border transition active:scale-95 ${
          dark
            ? 'border-white/25 bg-white/10 text-white backdrop-blur'
            : 'border-[#4B1537]/15 bg-[#FFF9EF]/80 text-[#4B1537]'
        }`}
      >
        <ArrowLeft size={18} strokeWidth={2.4} />
      </button>
      <div className="min-w-0 flex-1">
        <h1 className={`truncate font-display text-[19px] font-bold leading-tight ${dark ? 'text-white' : 'text-[#3D1030]'}`}>
          {title}
        </h1>
        {subtitle && (
          <p className={`truncate text-[11px] ${dark ? 'text-white/70' : 'text-[#8A6E5E]'}`}>{subtitle}</p>
        )}
      </div>
      {right}
    </div>
  )
}

export function Chip({ children, active = false, className = '', ...props }) {
  return (
    <button
      {...props}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-[11px] font-semibold transition ${
        active
          ? 'border-[#4B1537] bg-[#4B1537] text-[#F7E8D0] shadow-sm'
          : 'border-[#C9A227]/40 bg-[#FFF9EF] text-[#6B4B58]'
      } ${className}`}
    >
      {children}
    </button>
  )
}

export function Toggle({ checked, onChange, label }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors ${
        checked ? 'border-[#4B1537] bg-[#4B1537]' : 'border-[#B99C86] bg-[#E8D8C2]'
      }`}
    >
      <span
        className={`absolute top-0.5 h-4.5 w-4.5 rounded-full shadow transition-all ${
          checked ? 'left-[23px] bg-[#F3DFA9]' : 'left-0.5 bg-white'
        }`}
        style={{ height: 18, width: 18 }}
      />
    </button>
  )
}

export function SectionTitle({ children, action }) {
  return (
    <div className="mb-2 flex items-center justify-between">
      <h2 className="label-caps !text-[#7A5A49]">{children}</h2>
      {action}
    </div>
  )
}

export function IconButton({ children, label, onClick, className = '' }) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      className={`grid h-9 w-9 place-items-center rounded-full border border-[#4B1537]/12 bg-[#FFF9EF]/80 text-[#4B1537] transition active:scale-95 ${className}`}
    >
      {children}
    </button>
  )
}

export function LotusRule({ className = '' }) {
  return (
    <div className={`flex items-center gap-2 ${className}`} aria-hidden="true">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#C9A227]/70" />
      <svg width="26" height="12" viewBox="0 0 26 12" fill="none">
        <path d="M13 1.5c1.6 2.2 2.3 3.9 2.3 5.2 0 2-1 3.2-2.3 3.9-1.3-.7-2.3-1.9-2.3-3.9 0-1.3.7-3 2.3-5.2Z" fill="#C9A227" />
        <path d="M7.6 4.2c2.1.2 3.6.8 4.3 1.8 1 1.5.8 3.1.1 4.4-1.4-.2-2.8-1-3.6-2.6-.5-1-.7-2.2-.8-3.6Z" fill="#C9A227" opacity=".8" />
        <path d="M18.4 4.2c-2.1.2-3.6.8-4.3 1.8-1 1.5-.8 3.1-.1 4.4 1.4-.2 2.8-1 3.6-2.6.5-1 .7-2.2.8-3.6Z" fill="#C9A227" opacity=".8" />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#C9A227]/70" />
    </div>
  )
}
