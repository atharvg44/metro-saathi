import { LINES, STATION_BY_ID } from '../data/metroData'

/** Station display name in the current language (Marathi names come from the engine data). */
const HI_NAMES = {
  MM_DISTRICT_COURT: 'जिला न्यायालय',
  L3_DISTRICT_COURT: 'जिला न्यायालय',
  L3_HINJAWADI_PHASE_I: 'हिंजवडी फेज-1',
  L1_MAHATMA_PHULE_MANDAI: 'महात्मा फुले मंडई',
  L3_SAVITRIBAI_PHULE_PUNE_UNIVERSITY: 'सावित्रीबाई फुले पुणे विश्वविद्यालय',
  L1_SHIVAJI_NAGAR: 'शिवाजी नगर',
  L3_SHIVAJI_NAGAR: 'शिवाजी नगर',
  L1_SWARGATE: 'स्वारगेट',
  L1_PCMC: 'पीसीएमसी',
  L2_PMC: 'पुणे महानगरपालिका',
  L2_PUNE_RAILWAY_STATION: 'पुणे रेलवे स्टेशन',
  L2_RAMWADI: 'रामवाडी',
}

export function stationDisplay(id, stations, lang) {
  const api = stations?.[id]
  const staticName = STATION_BY_ID[id]?.name || (id === 'L3_DISTRICT_COURT' ? 'District Court' : undefined)
  if (lang === 'hi') return HI_NAMES[id] || api?.name?.mr || api?.name?.hi || staticName || api?.name?.en || id
  if (lang === 'mr') return api?.name?.mr || staticName || api?.name?.en || id
  return staticName || api?.name?.en || id
}

export function lineLabel(line, t) {
  return t(LINES[line]?.name || line)
}

export function todayValidTill(t) {
  return `10:30 PM · ${t('Today')}`
}

const PLACES = {
  'Dagdusheth Ganpati': { hi: 'दगडूशेठ गणपती', mr: 'दगडूशेठ गणपती' },
  'Shaniwar Wada': { hi: 'शनिवारवाडा', mr: 'शनिवारवाडा' },
  'Hinjewadi IT Park': { hi: 'हिंजवडी आईटी पार्क', mr: 'हिंजवडी आयटी पार्क' },
  'Pune Railway Station': { hi: 'पुणे रेलवे स्टेशन', mr: 'पुणे रेल्वे स्थानक' },
  'Pune Airport': { hi: 'पुणे एयरपोर्ट', mr: 'पुणे विमानतळ' },
  'Koregaon Park': { hi: 'कोरेगांव पार्क', mr: 'कोरेगाव पार्क' },
  'Pimpri-Chinchwad': { hi: 'पिंपरी-चिंचवड', mr: 'पिंपरी-चिंचवड' },
  Swargate: { hi: 'स्वारगेट', mr: 'स्वारगेट' },
  Wakad: { hi: 'वाकड', mr: 'वाकड' },
  Aundh: { hi: 'औंध', mr: 'औंध' },
  Balewadi: { hi: 'बालेवाडी', mr: 'बालेवाडी' },
  Kothrud: { hi: 'कोथरूड', mr: 'कोथरूड' },
  'Viman Nagar': { hi: 'विमान नगर', mr: 'विमान नगर' },
  Hadapsar: { hi: 'हडपसर', mr: 'हडपसर' },
  Katraj: { hi: 'कात्रज', mr: 'कात्रज' },
  Camp: { hi: 'कैंप', mr: 'कॅम्प' },
  Deccan: { hi: 'डेक्कन', mr: 'डेक्कन' },
}

export function localizePlace(place, lang) {
  if (!place) return place
  if (lang === 'en') return place
  return PLACES[place]?.[lang] || place
}

export function fallbackCabs(place) {
  const seed = [...(place || 'Pune')].reduce((a, c) => a + c.charCodeAt(0), 0)
  const drop = `${place || 'your destination'}, Pune`
  return [
    {
      id: 'uber',
      name: 'Uber',
      price: 84 + (seed % 26),
      eta: 4 + (seed % 4),
      link: `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=${encodeURIComponent(drop)}`,
    },
    { id: 'ola', name: 'Ola', price: 76 + (seed % 24), eta: 5 + (seed % 5), link: 'https://book.olacabs.com/' },
    { id: 'rapido', name: 'Rapido', price: 34 + (seed % 14), eta: 3 + (seed % 3), link: 'https://rapido.bike/' },
  ]
}

function displayTickets(tickets, stations, lang, t) {
  return (tickets || []).map((ticket) => ({
    ...ticket,
    fromName: stationDisplay(ticket.from, stations, lang),
    toName: stationDisplay(ticket.to, stations, lang),
    operatorName: t(ticket.operator === 'PUNERI_METRO' ? 'Puneri Metro' : 'Maha Metro'),
    lineName: t(LINES[ticket.line]?.name || ticket.line),
    validTill: todayValidTill(t),
    useAt: `${stationDisplay(ticket.from, stations, lang)} · ${t('Entry')}`,
    color: LINES[ticket.line]?.color,
  }))
}

/**
 * Turn the engine Route into everything the screens need:
 * names, steps, fare parts, tickets, next-station info and interchanges.
 */
export function buildView(route, tickets, stations, lang, t) {
  if (!route?.legs?.length) return null
  const rides = route.legs.filter((l) => l.kind === 'ride')
  const transfer = route.legs.find((l) => l.kind === 'transfer')
  const exit = route.legs.find((l) => l.kind === 'exit')
  const fromId = rides[0]?.from || exit?.station
  const toId = rides[rides.length - 1]?.to || exit?.station
  if (!fromId || !toId) return null
  const nm = (id) => stationDisplay(id, stations, lang)
  const fromName = nm(fromId)
  const toName = nm(toId)
  const lines = [...new Set(rides.map((r) => r.lineId))]
  const steps = []

  steps.push({
    kind: 'walk',
    title: t('Walk to {station}', { station: fromName }),
    detail: t('2 min · 100 m'),
    meta: '',
  })

  for (const leg of route.legs) {
    if (leg.kind === 'ride') {
      const count = (leg.stops?.length || 0) + 1
      let platform = leg.platform
      if (platform) {
        platform = platform
          .replace(/^Platform\s+(\d+)\s*—\s*/, `${t('Platform')} $1 — `)
          .replace(/Civil Court/g, stationDisplay('L3_DISTRICT_COURT', stations, lang))
          .replace(/Maan Depot/g, stationDisplay('L3_MAAN', stations, lang))
          .replace(/\(Down Line\)/g, `(${t('Down line')})`)
          .replace(/\(Up Line\)/g, `(${t('Up line')})`)
      }
      steps.push({
        kind: 'ride',
        line: leg.lineId,
        title: t('{line} towards {towards}', {
          line: lineLabel(leg.lineId, t),
          towards: nm(leg.towards),
        }),
        detail: t('{n} stops', { n: count }),
        platform,
        meta: `~${Math.round(leg.minutes)} ${t('min')}`,
        minutes: leg.minutes,
      })
    } else if (leg.kind === 'transfer') {
      steps.push({
        kind: 'transfer',
        title: t('Change at {station}', { station: nm(leg.from) }),
        detail: leg.operatorChange
          ? t('Walk {m} m · second ticket', { m: leg.walkM ?? 150 })
          : leg.instructions?.[0] || t('Follow the signs'),
        meta: '',
        operatorChange: leg.operatorChange,
        stationId: leg.from,
      })
    } else if (leg.kind === 'exit') {
      steps.push({
        kind: 'arrive',
        title: t('Arrive {station}', { station: nm(leg.station) }),
        detail: t('Follow exit signs'),
        meta: '',
      })
    }
  }

  const firstRide = rides[0]
  const lastRide = rides[rides.length - 1]
  const transferIdx = route.legs.findIndex((l) => l.kind === 'transfer')
  const transferFromLine = transferIdx > 0 ? route.legs[transferIdx - 1]?.lineId || null : null
  const transferToLine = transferIdx >= 0 ? route.legs[transferIdx + 1]?.lineId || null : null
  const nextStationId = firstRide ? firstRide.stops?.[0] || firstRide.to : toId
  const stopsLeft = firstRide ? (firstRide.stops?.length || 0) + 1 : 0
  const parts = (route.fare?.parts || []).map((p, i) => {
    const ticket = tickets?.[i]
    return {
      ...p,
      label: t(p.operator === 'PUNERI_METRO' ? 'Puneri Metro' : 'Maha Metro'),
      line: ticket?.line || (p.operator === 'PUNERI_METRO' ? 'L3' : 'L1'),
      fromName: ticket ? nm(ticket.from) : '',
      toName: ticket ? nm(ticket.to) : '',
    }
  })

  return {
    route,
    fromId,
    toId,
    fromName,
    toName,
    via: transfer ? nm(transfer.from) : '',
    lines,
    minutes: route.totalMinutes,
    fare: { total: route.fare?.total ?? null, parts },
    tickets: displayTickets(tickets, stations, lang, t),
    steps,
    firstRide,
    lastRide,
    transfer,
    transferName: transfer ? nm(transfer.from) : '',
    transferFromLine,
    transferToLine,
    exit,
    nextStationId,
    nextStationName: nextStationId ? nm(nextStationId) : '',
    stopsLeft,
    stepFree: route.stepFree,
    warnings: route.warnings || [],
    cabs: [],
    place: '',
    stationLabel: (id) => stationDisplay(id, stations, lang),
  }
}

export function viewFromResult(result, stations, lang, t) {
  const view = buildView(result?.route, result?.tickets, stations, lang, t)
  if (!view) return null
  view.cabs = result.cabs || fallbackCabs(result.place || view.toName)
  view.place = localizePlace(result.place || '', lang)
  return view
}
