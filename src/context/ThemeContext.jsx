import { createContext, useContext, useEffect, useState, useCallback } from 'react'

const ThemeContext = createContext(null)
const KEY = 'ebagram-theme'

// 'dark' | 'light' | 'system'
function resolve(pref) {
  if (pref === 'system') {
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  }
  return pref
}

export function ThemeProvider({ children }) {
  const [pref, setPref] = useState(() => localStorage.getItem(KEY) || 'dark')

  const apply = useCallback((p) => {
    document.documentElement.dataset.theme = resolve(p)
  }, [])

  useEffect(() => {
    apply(pref)
    localStorage.setItem(KEY, pref)
    if (pref === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: light)')
      const h = () => apply('system')
      mq.addEventListener('change', h)
      return () => mq.removeEventListener('change', h)
    }
  }, [pref, apply])

  return (
    <ThemeContext.Provider value={{ pref, setPref }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)
