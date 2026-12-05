import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import BottomNav from './components/BottomNav'
import Peacock from './components/Peacock'
import StatusBar from './components/StatusBar'
import { TripProvider, useTrip } from './context/TripContext'
import { LanguageProvider, useLanguage } from './i18n/LanguageContext'
import LanguageGate from './i18n/LanguageGate'
import Ask from './screens/Ask'
import Home from './screens/Home'
import Indoor from './screens/Indoor'
import Journey from './screens/Journey'
import Lost from './screens/Lost'
import NetworkMapScreen from './screens/NetworkMapScreen'
import Payment from './screens/Payment'
import Profile from './screens/Profile'
import Results from './screens/Results'
import Staff from './screens/Staff'
import Station from './screens/Station'
import Tickets from './screens/Tickets'

const NAV_ROUTES = ['/', '/tickets', '/station', '/profile']

function Shell() {
  const { pathname } = useLocation()
  const { toast } = useTrip()
  const dark = pathname === '/lost'
  const showNav = NAV_ROUTES.includes(pathname)

  return (
    <div className="stage">
      <div className="poster-frame" />
      <Peacock className="poster-corner left-[-70px] bottom-[-50px]" />
      <Peacock className="poster-corner right-[-60px] top-[-40px] rotate-180" />

      <div className="hidden min-[1180px]:flex fixed left-9 top-1/2 z-0 -translate-y-1/2 flex-col items-center gap-3 opacity-70">
        <span className="h-20 w-px bg-[#C9A227]/60" />
        <span className="[writing-mode:vertical-rl] font-display text-[12px] italic tracking-wide text-[#4B1537]">
          Travel Smart. Travel Pune.
        </span>
        <span className="h-20 w-px bg-[#C9A227]/60" />
      </div>
      <div className="hidden min-[1180px]:flex fixed right-9 top-1/2 z-0 -translate-y-1/2 flex-col items-center gap-3 opacity-70">
        <span className="h-20 w-px bg-[#C9A227]/60" />
        <span className="[writing-mode:vertical-rl] rotate-180 font-display text-[12px] italic tracking-wide text-[#4B1537]">
          Pune Metro · Maharashtra chi Shaan
        </span>
        <span className="h-20 w-px bg-[#C9A227]/60" />
      </div>

      <div className="phone-shell">
        <div className="phone-screen" style={dark ? { background: '#121618' } : undefined}>
          <div className="phone-island" />
          <StatusBar dark={dark} />
          <div className="relative min-h-0 flex-1 overflow-hidden">
            <Outlet />
          </div>
          {showNav && <BottomNav />}
          {toast && (
            <div
              className={`pointer-events-none absolute left-1/2 z-[80] -translate-x-1/2 whitespace-nowrap rounded-full bg-[#3D1030] px-4 py-2 text-[10.5px] font-semibold text-[#F7E8D0] shadow-lg fade-up ${
                pathname === '/lost' || pathname === '/station' ? 'top-20' : 'bottom-24'
              }`}
            >
              {toast}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <LanguageProvider>
      <Root />
    </LanguageProvider>
  )
}

function Root() {
  const { lang } = useLanguage()
  if (!lang) return <LanguageGate />
  return (
    <TripProvider>
      <Routes>
        <Route element={<Shell />}>
          <Route path="/" element={<Home />} />
          <Route path="/map" element={<NetworkMapScreen />} />
          <Route path="/results" element={<Results />} />
          <Route path="/pay" element={<Payment />} />
          <Route path="/tickets" element={<Tickets />} />
          <Route path="/station" element={<Station />} />
          <Route path="/journey" element={<Journey />} />
          <Route path="/indoor" element={<Indoor />} />
          <Route path="/ask" element={<Ask />} />
          <Route path="/lost" element={<Lost />} />
          <Route path="/staff" element={<Staff />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </TripProvider>
  )
}
