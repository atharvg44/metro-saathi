import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { DICT } from './translations'

const LanguageContext = createContext(null)
const STORAGE_KEY = 'ms.lang'

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    if (typeof window === 'undefined') return null
    const saved = window.localStorage.getItem(STORAGE_KEY)
    return ['en', 'hi', 'mr'].includes(saved) ? saved : null
  })

  useEffect(() => {
    document.documentElement.lang = lang || 'en'
  }, [lang])

  const setLang = (next, persist = true) => {
    setLangState(next)
    if (persist && typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEY, next)
  }

  const t = useMemo(() => {
    const active = lang || 'en'
    return (key, vars) => {
      let s = DICT[active]?.[key] ?? key
      if (vars) {
        for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v))
      }
      return s
    }
  }, [lang])

  return <LanguageContext.Provider value={{ lang, setLang, t }}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider')
  return ctx
}

export const LANG_LABEL = { en: 'EN', hi: 'हिं', mr: 'मरा' }
