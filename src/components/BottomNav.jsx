import { Home, Ticket, Camera, UserRound, Map } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'

export default function BottomNav() {
  const { t } = useLanguage()
  const items = [
    { to: '/', label: t('Home'), icon: Home, end: true },
    { to: '/tickets', label: t('Tickets'), icon: Ticket },
    { to: '/lost', label: t('Lost?'), icon: Camera, hero: true },
    { to: '/station', label: t('Station'), icon: Map },
    { to: '/profile', label: t('Trips'), icon: UserRound },
  ]
  return (
    <nav className="relative z-40 shrink-0 border-t border-[#C9A227]/50 bg-[linear-gradient(180deg,#4B1537_0%,#3A0F2B_100%)] pb-[max(env(safe-area-inset-bottom),8px)] pt-2">
      <div className="mx-auto flex max-w-md items-end justify-around px-2">
        {items.map(({ to, label, icon: Icon, end, hero }) => (
          <NavLink key={to} to={to} end={end} className="group flex w-1/5 flex-col items-center gap-1">
            {({ isActive }) => (
              <>
                <span
                  className={`grid place-items-center rounded-full transition-all ${
                    hero
                      ? `h-10 w-10 -mt-3 border ${
                          isActive
                            ? 'border-[#E7CE8C] bg-[#E7CE8C] text-[#3A0F2B] shadow-[0_6px_16px_-4px_rgba(231,206,140,.7)]'
                            : 'border-[#E7CE8C]/60 bg-[#5C1F45] text-[#F0DCA9]'
                        }`
                      : 'h-7 w-7'
                  }`}
                >
                  <Icon size={hero ? 19 : 19} strokeWidth={isActive ? 2.5 : 2} className={!isActive && !hero ? 'text-[#CDB7C4]' : ''} />
                </span>
                <span className={`text-[9px] font-semibold tracking-wide ${isActive ? 'text-[#F3DFA9]' : 'text-[#C9AEBE]'}`}>
                  {label}
                </span>
                <span className={`h-[3px] w-4 rounded-full transition-all ${isActive ? 'bg-[#E7CE8C]' : 'bg-transparent'}`} />
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
