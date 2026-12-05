import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { DEMO_TRIP } from '../data/metroData'
import { api } from '../lib/api'
import { buildView, fallbackCabs, localizePlace, stationDisplay } from '../lib/trip'
import { useLanguage } from '../i18n/LanguageContext'

const TripContext = createContext(null)

export function TripProvider({ children }) {
  const { lang, t } = useLanguage()
  const [from, setFrom] = useState({ id: DEMO_TRIP.fromId, name: DEMO_TRIP.from })
  const [to, setTo] = useState({ id: DEMO_TRIP.toId, name: DEMO_TRIP.to })
  const [route, setRoute] = useState(null)
  const [tickets, setTickets] = useState([])
  const [cabs, setCabs] = useState([])
  const [place, setPlace] = useState('')
  const [stations, setStations] = useState({})
  const [stepFree, setStepFree] = useState(false)
  const [activeTicket, setActiveTicket] = useState(0)
  const [paid, setPaid] = useState(true)
  const [journeyPhase, setJourneyPhase] = useState(0)
  const [journeyStage, setJourneyStage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)
  const [toast, setToast] = useState('')

  // Station names/lines for the current language.
  useEffect(() => {
    let alive = true
    api
      .stations()
      .then((res) => {
        if (!alive) return
        setStations(Object.fromEntries((res.stations || []).map((s) => [s.id, s])))
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  // The trip always comes from the deterministic engine.
  useEffect(() => {
    if (!from?.id || !to?.id) return
    if (from.id === to.id) {
      setRoute(null)
      setTickets([])
      setCabs([])
      setLoading(false)
      setError(t('Start and destination are the same.'))
      return
    }
    let cancelled = false
    setLoading(true)
    setError('')
    const timer = window.setTimeout(async () => {
      try {
        const res = await api.route({ from: from.id, to: to.id, stepFree })
        if (cancelled) return
        setRoute(res.route)
        setTickets(res.tickets || [])
        setCabs(res.cabs || [])
        setPlace(res.place || res.to?.name || '')
        setActiveTicket(0)
        setJourneyPhase(0)
        setJourneyStage(0)
      } catch (e) {
        if (cancelled) return
        setRoute(null)
        setTickets([])
        setCabs([])
        setError(e?.userMessage || 'Could not plan this trip. Try another station.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }, 180)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [from?.id, to?.id, stepFree, version, t])

  const view = useMemo(() => {
    const base = buildView(route, tickets, stations, lang, t)
    if (base) {
      const toApi = stations[base.toId]?.name?.en
      const isLandmark = place && place !== toApi && place !== base.toName
      base.place = isLandmark ? localizePlace(place, lang) : ''
      base.cabs = cabs.length ? cabs : fallbackCabs(base.place || base.toName)
    }
    return base
  }, [route, tickets, stations, lang, t, cabs, place])

  const applyResult = (result) => {
    if (!result?.route) return false
    const rides = result.route.legs.filter((l) => l.kind === 'ride')
    const fromId = rides[0]?.from
    const toId = rides[rides.length - 1]?.to
    if (fromId) setFrom({ id: fromId, name: stationDisplay(fromId, stations, lang) })
    if (toId) setTo({ id: toId, name: stationDisplay(toId, stations, lang) })
    setRoute(result.route)
    setTickets(result.tickets || [])
    setCabs(result.cabs || [])
    setPlace(result.place || '')
    setActiveTicket(0)
    setJourneyPhase(0)
    setJourneyStage(0)
    setError('')
    setLoading(false)
    return true
  }

  const stationLabel = (id, fallback) => (id ? stationDisplay(id, stations, lang) : fallback || '')

  const journeyRide = journeyPhase === 2 ? view?.lastRide : view?.firstRide
  const journeyStops = useMemo(
    () => (journeyRide ? [journeyRide.from, ...(journeyRide.stops || []), journeyRide.to] : []),
    [journeyRide],
  )
  const journeyAtTransfer = !!view?.transfer && journeyPhase === 0 && journeyStage >= journeyStops.length - 1
  const journeyComplete = journeyPhase === 2 && journeyStops.length > 0 && journeyStage >= journeyStops.length - 1

  const value = useMemo(
    () => ({
      from,
      to,
      setFrom,
      setTo,
      swap: () => {
        setFrom(to)
        setTo(from)
      },
      stationLabel,
      stations,
      route,
      view,
      tickets,
      cabs,
      place,
      loading,
      error,
      refresh: () => setVersion((v) => v + 1),
      applyResult,
      journeyPhase,
      journeyStage,
      journeyRide,
      journeyStops,
      journeyAtTransfer,
      journeyComplete,
      advanceJourney: () => {
        if (!view) return
        if (journeyStage < journeyStops.length - 1) setJourneyStage((s) => s + 1)
        else if (journeyPhase === 0 && view.transfer) setJourneyPhase(1)
      },
      skipToTransfer: () => {
        if (!view?.transfer || journeyStops.length === 0) return
        setJourneyStage(journeyStops.length - 1)
        setJourneyPhase(1)
      },
      continueAfterTransfer: () => {
        setJourneyPhase(2)
        setJourneyStage(0)
      },
      resetJourney: () => {
        setJourneyPhase(0)
        setJourneyStage(0)
      },
      stepFree,
      setStepFree,
      activeTicket,
      setActiveTicket,
      paid,
      setPaid,
      toast,
      flash: (msg) => {
        setToast(msg)
        window.setTimeout(() => setToast(''), 2600)
      },
    }),
    [from, to, stations, route, view, tickets, cabs, place, loading, error, stepFree, activeTicket, paid, toast, lang, journeyPhase, journeyStage, journeyRide, journeyStops, journeyAtTransfer, journeyComplete],
  )

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>
}

export function useTrip() {
  const ctx = useContext(TripContext)
  if (!ctx) throw new Error('useTrip must be used inside TripProvider')
  return ctx
}
