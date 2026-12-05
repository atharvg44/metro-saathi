import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  Check,
  ChevronRight,
  Image,
  MapPin,
  RefreshCw,
  ScanLine,
  ShieldCheck,
  SwitchCamera,
  TriangleAlert,
  Volume2,
  X,
  Zap,
} from 'lucide-react'
import CameraScene from '../components/CameraScene'
import PickerSheet from '../components/PickerSheet'
import { Screen } from '../components/ui'
import { api } from '../lib/api'
import { speak } from '../lib/speech'
import { useTrip } from '../context/TripContext'
import { useLanguage } from '../i18n/LanguageContext'

const VOICE = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' }

function demoSign() {
  const c = document.createElement('canvas')
  c.width = 720
  c.height = 400
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#1E3A8A'
  ctx.fillRect(0, 0, 720, 400)
  ctx.fillStyle = '#FFFFFF'
  ctx.textAlign = 'center'
  ctx.font = 'bold 58px Arial'
  ctx.fillText('District Court', 360, 180)
  ctx.font = '30px Arial'
  ctx.fillText('Pune Metro  ·  Platform 1', 360, 245)
  ctx.font = '24px Arial'
  ctx.fillStyle = '#DBEAFE'
  ctx.fillText('Purple Line', 360, 305)
  return c.toDataURL('image/jpeg', 0.8).split(',')[1]
}

export default function Lost() {
  const navigate = useNavigate()
  const { t, lang } = useLanguage()
  const { view, stationLabel, flash } = useTrip()
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const [cameraOn, setCameraOn] = useState(false)
  const [facing, setFacing] = useState('environment')
  const [flashOn, setFlashOn] = useState(false)
  const [analysing, setAnalysing] = useState(false)
  const [result, setResult] = useState(null)
  const [captured, setCaptured] = useState(false)
  const [picker, setPicker] = useState(false)
  const [shot, setShot] = useState(false)

  useEffect(() => {
    let cancelled = false
    let stream
    if (!navigator.mediaDevices?.getUserMedia) return
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((tr) => tr.stop())
          return
        }
        stream = s
        streamRef.current = s
        if (videoRef.current) {
          videoRef.current.srcObject = s
          videoRef.current.play?.().catch(() => {})
        }
        setCameraOn(true)
      })
      .catch(() => setCameraOn(false))
    return () => {
      cancelled = true
      stream?.getTracks().forEach((tr) => tr.stop())
      streamRef.current = null
    }
  }, [facing])

  const station = result?.status === 'identified' ? stationLabel(result.stationId) : null
  const direction = station
    ? view?.transfer
      ? t('You are at {station}. Take the escalator or lift down to the {line} platform.', {
          station,
          line: t('Purple Line'),
        })
      : t('You are at {station}. Follow the signs to your platform.', { station })
    : t("I can't tell where you are from this photo, so I won't guess. Choose your station or show the staff card.")

  const speakResult = () => {
    speak(`${result?.message || ''} ${station ? direction : ''}`, VOICE[lang] || 'en-IN')
    flash(t('Reading the direction aloud…'))
  }

  const analyse = async (useDemo = false) => {
    if (analysing) return
    setShot(true)
    window.setTimeout(() => setShot(false), 160)
    setAnalysing(true)
    setResult(null)
    try {
      let base64 = ''
      const video = videoRef.current
      if (!useDemo && cameraOn && video && video.videoWidth) {
        const max = 720
        const scale = Math.min(1, max / Math.max(video.videoWidth, video.videoHeight))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(video.videoWidth * scale)
        canvas.height = Math.round(video.videoHeight * scale)
        canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height)
        base64 = canvas.toDataURL('image/jpeg', 0.78).split(',')[1]
      } else {
        base64 = demoSign()
      }
      setCaptured(!cameraOn)
      const res = await api.lost({ imageBase64: base64, mimeType: 'image/jpeg', language: lang })
      setResult(res)
      if (res.status === 'identified') flash(`${t('Station recognised')} · ${stationLabel(res.stationId)}`)
      else flash(t('Not sure — please show the staff card'))
    } catch (e) {
      setResult({ status: 'unsure', message: e?.userMessage || t("I can't tell where you are from this photo, so I won't guess. Choose your station or show the staff card."), readText: [] })
    } finally {
      setAnalysing(false)
    }
  }

  const applyStation = (s) => {
    setResult({ status: 'identified', stationId: s.id, message: `${t('Station selected')} · ${stationLabel(s.id)}` })
    setPicker(false)
  }

  return (
    <Screen className="relative overflow-hidden bg-[#121618] text-white">
      {cameraOn ? (
        <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <CameraScene className="absolute inset-0 h-full w-full" />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/60 via-black/5 to-black/85" />

      <div className="relative z-10 flex h-full flex-col">
        <div className="flex items-center justify-between px-4 pt-1">
          <button onClick={() => navigate('/journey')} aria-label={t('Close')} className="grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-white/10 backdrop-blur">
            <X size={17} />
          </button>
          <div className="text-center">
            <div className="text-[11.5px] font-bold">{t("I'm lost")}</div>
            <div className="text-[8px] text-white/60">{t('Point at a station signboard')}</div>
          </div>
          <button
            onClick={() => setFlashOn((v) => !v)}
            aria-label={t('Flashlight')}
            className={`grid h-9 w-9 place-items-center rounded-full border backdrop-blur ${flashOn ? 'border-[#F3DFA9] bg-[#F3DFA9] text-[#3D1030]' : 'border-white/25 bg-white/10'}`}
          >
            <Zap size={16} />
          </button>
        </div>

        <div className="mx-auto mt-2 flex items-center gap-1.5 rounded-full border border-white/20 bg-black/35 px-3 py-1 text-[8px] font-semibold backdrop-blur">
          <ScanLine size={11} className="text-[#F3DFA9]" />
          {t('Live camera')} · Gemini · {t('Tap to analyse')}
        </div>

        <div className="flex-1" />

        <div className="px-4">
          <div className="fade-up rounded-2xl border border-[#C9A227]/40 bg-[#FFF9EF] p-3 text-[#2E1B24] shadow-[0_20px_50px_-20px_rgba(0,0,0,.8)]">
            <div className="flex items-center justify-between">
              <span className="text-[8px] font-bold uppercase tracking-[0.14em] text-[#8A6E5E]">{t('Saathi sees')}</span>
              <span className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[8px] font-bold ${station ? 'bg-[#E7F5EA] text-[#2E7D32]' : 'bg-[#FCE7EF] text-[#B0124B]'}`}>
                {station ? <ShieldCheck size={10} /> : <TriangleAlert size={10} />}
                {station ? t('High confidence') : t('Not sure')}
              </span>
            </div>

            {analysing ? (
              <div className="mt-2 flex items-center gap-2 py-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#C9A227]/40 border-t-[#4B1537]" />
                <span className="text-[11px] font-semibold text-[#6B4B58]">{t('Reading the sign…')}</span>
              </div>
            ) : station ? (
              <>
                <div className="mt-2 flex items-start gap-2.5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#F5EAF8] text-[#7B1FA2]">
                    <ArrowUpRight size={21} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-bold leading-snug">{station}</div>
                    <div className="mt-0.5 flex items-center gap-1 text-[9.5px] text-[#6B4B58]">
                      <MapPin size={10} /> {t('Purple Line')}
                    </div>
                    <div className="mt-1 text-[8.5px] leading-snug text-[#8A6E5E]">{direction}</div>
                  </div>
                </div>
                {result?.readText?.length > 0 && (
                  <div className="mt-1.5 rounded-lg bg-[#FBF1DF] px-2 py-1 text-[8px] text-[#7A5A49]">
                    {t('Sign reads:')} {result.readText.join(' · ')}
                  </div>
                )}
              </>
            ) : result ? (
              <div className="mt-2 flex items-start gap-2.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#FCE7EF] text-[#B0124B]">
                  <TriangleAlert size={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[12px] font-bold leading-snug">{t("I can't tell where you are")}</div>
                  <div className="mt-1 text-[9px] leading-snug text-[#8A6E5E]">{t("I won't guess. Choose your station or show the staff card.")}</div>
                </div>
              </div>
            ) : (
              <div className="mt-2 text-[10px] leading-relaxed text-[#6B4B58]">
                {t('Point the camera at a signboard and tap the shutter. I will read the station name.')}
              </div>
            )}

            <div className="mt-2.5 grid grid-cols-2 gap-1.5">
              <button onClick={speakResult} className="flex items-center justify-center gap-1 rounded-xl border border-[#C9A227]/45 bg-[#FBF1DF] py-2 text-[9.5px] font-bold text-[#4B1537]">
                <Volume2 size={12} /> {t('Read aloud')}
              </button>
              <button onClick={() => navigate('/staff')} className="flex items-center justify-center gap-1 rounded-xl bg-[#4B1537] py-2 text-[9.5px] font-bold text-[#F7E8D0]">
                {t('Show to staff')} <ArrowRight size={12} />
              </button>
            </div>
            {!station && result && (
              <button onClick={() => setPicker(true)} className="mt-1.5 flex w-full items-center justify-center gap-1 rounded-xl border border-[#C9A227]/40 bg-[#FFF9EF] py-1.5 text-[9px] font-bold text-[#8A5A16]">
                <MapPin size={11} /> {t('Choose your station')} <ChevronRight size={11} />
              </button>
            )}
          </div>

          <button onClick={() => navigate('/staff')} className="fade-up mt-2 flex w-full items-center gap-2.5 rounded-2xl border border-white/20 bg-white/95 p-2.5 text-left text-[#2E1B24] backdrop-blur">
            <span className="shrink-0 rounded-lg bg-white p-1">
              <QRCodeSVG value="METRO-SAATHI-STAFF-HELP-DEMO" size={44} fgColor="#3D1030" bgColor="#FFFFFF" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[10.5px] font-bold">{t('Need staff assistance?')}</span>
              <span className="block text-[8.5px] leading-snug text-[#6B4B58]">{t('Open the full-screen card in Marathi, Hindi & English.')}</span>
            </span>
            <ArrowRight size={14} className="text-[#8A5A16]" />
          </button>

          <div className="mt-3 flex items-end justify-around pb-3">
            <button onClick={() => flash(t('Gallery upload is not in this demo'))} className="grid h-10 w-10 place-items-center rounded-xl border border-white/25 bg-white/10 backdrop-blur" aria-label="Gallery">
              <Image size={18} />
            </button>
            <button onClick={() => analyse(false)} aria-label={t('Analyse this frame')} className="relative grid h-16 w-16 place-items-center rounded-full border-4 border-white/80 bg-white/15">
              <span className={`h-12 w-12 rounded-full bg-white shadow-inner ${analysing ? 'animate-pulse bg-[#F3DFA9]' : ''}`} />
              {analysing && <span className="absolute inset-0 animate-ping rounded-full border-2 border-white/50" />}
            </button>
            <button
              onClick={() => {
                setFacing((f) => (f === 'environment' ? 'user' : 'environment'))
                flash(t('Switching camera'))
              }}
              className="grid h-10 w-10 place-items-center rounded-xl border border-white/25 bg-white/10 backdrop-blur"
              aria-label="Switch camera"
            >
              <SwitchCamera size={18} />
            </button>
          </div>

          <div className="flex items-center justify-between pb-3">
            <button onClick={() => analyse(true)} className="flex items-center gap-1 text-[8.5px] font-semibold text-white/70">
              <RefreshCw size={10} /> {t('Use demo sign')}
            </button>
            <span className="flex items-center gap-1 text-[8px] text-white/45">
              <Camera size={9} /> {cameraOn ? t('Live camera · one frame per tap') : t('Demo camera · add a signboard photo')}
            </span>
          </div>
        </div>
      </div>

      {shot && <div className="absolute inset-0 z-50 bg-white" />}
      <PickerSheet open={picker} onClose={() => setPicker(false)} title={t('Choose your station')} onPick={applyStation} />
      {captured && <span className="sr-only">demo</span>}
    </Screen>
  )
}
