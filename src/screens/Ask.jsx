import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Check, ChevronRight, Globe2, Mic, Send, Sparkles, Volume2 } from 'lucide-react'
import AiRouteCard from '../components/AiRouteCard'
import LanguageSheet from '../i18n/LanguageSheet'
import Peacock from '../components/Peacock'
import { Screen, TopBar } from '../components/ui'
import { api } from '../lib/api'
import { speak } from '../lib/speech'
import { useTrip } from '../context/TripContext'
import { useLanguage, LANG_LABEL } from '../i18n/LanguageContext'

const VOICE = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' }

export default function Ask() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const { t, lang } = useLanguage()
  const { from, stepFree, applyResult, stations, flash } = useTrip()
  const [langOpen, setLangOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([])
  const [busy, setBusy] = useState(false)
  const [listening, setListening] = useState(false)
  const sentInitial = useRef(false)
  const recRef = useRef(null)
  const bottomRef = useRef(null)

  const quick = [
    { label: t('Take me to Dagdusheth'), q: 'Take me to Dagdusheth' },
    { label: t('Best route to Swargate?'), q: 'Best route to Swargate?' },
    { label: t('Metro timings?'), q: 'Metro timings?' },
    { label: t('Is it accessible?'), q: 'Is the metro accessible for a wheelchair?' },
  ]

  const ask = async (text) => {
    const clean = String(text || '').trim()
    if (!clean || busy) return
    setInput('')
    setMessages((m) => [...m, { from: 'user', text: clean }])
    setBusy(true)
    try {
      const result = await api.ai({
        text: clean,
        language: lang,
        stepFree,
        fromId: from?.id,
      })
      if (result.route) {
        setMessages((m) => [...m, { from: 'bot', kind: 'route', text: result.reply, result }])
      } else {
        setMessages((m) => [...m, { from: 'bot', kind: 'text', text: result.reply || t('I could not find an answer. Please try again.') }])
      }
    } catch (e) {
      setMessages((m) => [...m, { from: 'bot', kind: 'text', text: e?.userMessage || t('The AI helper is busy. Please try again or pick a station.') }])
    } finally {
      setBusy(false)
    }
  }

  // The home search sends ?q=... here.
  useEffect(() => {
    const q = params.get('q')
    if (q && !sentInitial.current) {
      sentInitial.current = true
      ask(q)
      setParams({}, { replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, busy])

  useEffect(() => () => recRef.current?.stop?.(), [])

  const startVoice = () => {
    if (listening) {
      recRef.current?.stop?.()
      setListening(false)
      return
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) {
      flash(t('Voice input is not available in this browser'))
      return
    }
    const rec = new SR()
    rec.lang = VOICE[lang] || 'en-IN'
    rec.interimResults = false
    rec.maxAlternatives = 1
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || ''
      setListening(false)
      if (transcript) ask(transcript)
    }
    rec.onerror = () => {
      setListening(false)
      flash(t('Could not hear that. Try again.'))
    }
    rec.onend = () => setListening(false)
    recRef.current = rec
    setListening(true)
    rec.start()
  }

  const startJourney = (result) => {
    if (applyResult(result)) navigate('/results')
    else flash(t('Could not open that route. Please try another.'))
  }

  const lastBot = [...messages].reverse().find((m) => m.from === 'bot' && m.kind === 'text')

  return (
    <Screen className="relative">
      <TopBar
        title={t('Ask Saathi AI')}
        backTo="/"
        subtitle={t('Gemini trip planner · EN / हिंदी / मराठी')}
        right={
          <button
            onClick={() => setLangOpen(true)}
            className="flex items-center gap-1 rounded-full border border-[#C9A227]/40 bg-[#FFF9EF] px-2.5 py-1.5 text-[10px] font-bold text-[#4B1537]"
          >
            <Globe2 size={12} /> {LANG_LABEL[lang] || 'EN'}
          </button>
        }
      />

      <div className="screen-body px-4 pb-4">
        <div className="flex flex-col items-center pb-2 pt-1">
          <span className="rounded-full bg-[#F2E3CD] px-2 py-0.5 text-[8px] font-semibold uppercase tracking-wide text-[#8A6E5E]">
            {t('Today')} · 8:47 AM
          </span>
        </div>

        <div className="flex items-start gap-2">
          <span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[#C9A227]/40 bg-[#FFF9EF]">
            <Peacock className="h-5 w-5" />
          </span>
          <div className="max-w-[82%] rounded-2xl rounded-tl-md border border-[#C9A227]/35 bg-[#FFF9EF] px-3 py-2.5">
            <p className="text-[11.5px] leading-relaxed text-[#2E1B24]">{t('Namaskar! How can I help you today?')}</p>
            <p className="mt-1 text-[9px] text-[#8A6E5E]">{t('Hindi, Marathi or English — speak or type.')}</p>
          </div>
        </div>

        {messages.length === 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5 pl-9">
            {quick.map((q) => (
              <button
                key={q.label}
                onClick={() => ask(q.q)}
                className="rounded-full border border-[#C9A227]/45 bg-[#FFF9EF] px-2.5 py-1.5 text-[9.5px] font-semibold text-[#6B4B58] transition hover:bg-[#F9EDD9]"
              >
                {q.label}
              </button>
            ))}
          </div>
        )}

        <div className="mt-3 space-y-2.5">
          {messages.map((m, i) => (
            <div key={i} className={`fade-up flex ${m.from === 'user' ? 'justify-end' : 'items-start gap-2'}`}>
              {m.from === 'bot' && (
                <span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[#C9A227]/40 bg-[#FFF9EF]">
                  <Peacock className="h-5 w-5" />
                </span>
              )}
              {m.from === 'user' ? (
                <div className="max-w-[80%] rounded-2xl rounded-tr-md bg-[linear-gradient(135deg,#6D1B4E,#4B1537)] px-3 py-2 text-[11px] leading-relaxed text-[#FFF9EF]">
                  {m.text}
                </div>
              ) : m.kind === 'route' ? (
                <div className="min-w-0 max-w-[88%] flex-1">
                  {m.text && (
                    <div className="mb-1.5 rounded-2xl rounded-tl-md border border-[#C9A227]/35 bg-[#FFF9EF] px-3 py-2">
                      <p className="text-[10.5px] leading-relaxed text-[#2E1B24]">{m.text}</p>
                    </div>
                  )}
                  <AiRouteCard result={m.result} stations={stations} lang={lang} t={t} onStart={startJourney} />
                </div>
              ) : (
                <div className="max-w-[84%] rounded-2xl rounded-tl-md border border-[#C9A227]/35 bg-[#FFF9EF] px-3 py-2.5">
                  <p className="whitespace-pre-line text-[10.5px] leading-relaxed text-[#2E1B24]">{m.text}</p>
                  <button
                    onClick={() => speak(m.text, VOICE[lang] || 'en-IN')}
                    aria-label={t('Read aloud')}
                    className="mt-1.5 flex items-center gap-1 text-[8.5px] font-semibold text-[#7B1FA2]"
                  >
                    <Volume2 size={11} /> {t('Read aloud')}
                  </button>
                </div>
              )}
            </div>
          ))}

          {busy && (
            <div className="flex items-start gap-2">
              <span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[#C9A227]/40 bg-[#FFF9EF]">
                <Peacock className="h-5 w-5" />
              </span>
              <div className="flex items-center gap-1 rounded-2xl rounded-tl-md border border-[#C9A227]/35 bg-[#FFF9EF] px-3 py-2.5">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#B0124B]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#B0124B]" style={{ animationDelay: '120ms' }} />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#B0124B]" style={{ animationDelay: '240ms' }} />
                <span className="ml-1 text-[9px] font-semibold text-[#8A6E5E]">{t('Thinking…')}</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {messages.length > 0 && !busy && (
          <div className="mt-3 flex gap-1.5 overflow-x-auto pl-9 no-scrollbar">
            {quick.map((q) => (
              <button
                key={q.label}
                onClick={() => ask(q.q)}
                className="shrink-0 rounded-full border border-[#C9A227]/45 bg-[#FFF9EF] px-2.5 py-1 text-[9px] font-semibold text-[#6B4B58]"
              >
                {q.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-[#C9A227]/35 bg-[#F7E8D0]/95 px-3 pb-3 pt-2 backdrop-blur">
        <div className="flex items-center gap-2 rounded-full border border-[#C9A227]/45 bg-[#FFF9EF] px-3 py-1.5 shadow-sm">
          <Sparkles size={14} className="shrink-0 text-[#B0124B]" />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && ask(input)}
            placeholder={t('Type or speak…')}
            className="min-w-0 flex-1 bg-transparent py-1.5 text-[11.5px] text-[#2E1B24] outline-none placeholder:text-[#A68B78]"
          />
          <button
            onClick={startVoice}
            aria-label={t('Voice input')}
            className={`grid h-7 w-7 shrink-0 place-items-center rounded-full transition ${
              listening ? 'bg-[#B0124B] text-white pulse-ring' : 'bg-[#F4E6D1] text-[#7A5A49]'
            }`}
          >
            <Mic size={13} />
          </button>
          <button onClick={() => ask(input)} aria-label={t('Send')} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#4B1537] text-[#F7E8D0]">
            <Send size={14} />
          </button>
        </div>
        <p className="mt-1 text-center text-[7.5px] text-[#A68B78]">
          {t('Gemini can make mistakes. Check fares and times. Demo tickets are not valid for travel.')}
        </p>
      </div>

      <LanguageSheet open={langOpen} onClose={() => setLangOpen(false)} />
      {lastBot && <span className="sr-only">{lastBot.text}</span>}
    </Screen>
  )
}
