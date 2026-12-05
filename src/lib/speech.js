export function speak(text, lang = 'en-IN') {
  if (typeof window === 'undefined' || !window.speechSynthesis) return false
  try {
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = lang
    u.rate = 0.92
    u.pitch = 1
    const voices = window.speechSynthesis.getVoices()
    const match = voices.find((v) => v.lang === lang) || voices.find((v) => v.lang.startsWith(lang.split('-')[0]))
    if (match) u.voice = match
    window.speechSynthesis.speak(u)
    return true
  } catch {
    return false
  }
}
