import { Signal, Wifi, BatteryFull } from 'lucide-react'

export default function StatusBar({ dark = false }) {
  return (
    <div
      className={`relative z-50 flex shrink-0 items-center justify-between px-7 pb-1 pt-3 text-[13px] font-semibold tracking-tight ${
        dark ? 'text-white' : 'text-[#2E1B24]'
      }`}
    >
      <span>9:41</span>
      <div className="flex items-center gap-1.5">
        <Signal size={14} strokeWidth={2.4} />
        <Wifi size={15} strokeWidth={2.4} />
        <BatteryFull size={19} strokeWidth={2} />
      </div>
    </div>
  )
}
