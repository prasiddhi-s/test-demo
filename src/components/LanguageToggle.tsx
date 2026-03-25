import React, { useState, useRef, useEffect } from 'react'
import { useTranslation } from 'react-i18next'

const LANGUAGES = [
  { code: 'en', label: 'English', flag: '🇬🇧', native: 'English' },
  { code: 'hi', label: 'Hindi', flag: '🇮🇳', native: 'हिंदी' },
  { code: 'te', label: 'Telugu', flag: '🇮🇳', native: 'తెలుగు' },
  { code: 'ta', label: 'Tamil', flag: '🇮🇳', native: 'தமிழ்' },
]

const LanguageToggle: React.FC = () => {
  const { i18n } = useTranslation()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const current = LANGUAGES.find(l => l.code === i18n.language) || LANGUAGES[0]

  const change = (lng: string) => {
    i18n.changeLanguage(lng)
    localStorage.setItem('locale', lng)
    setOpen(false)
  }

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block' }}>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          display: 'flex', alignItems: 'center', gap: '6px',
          padding: '7px 12px', borderRadius: '20px',
          background: open ? '#f0fdf4' : 'rgba(255,255,255,0.7)',
          border: '1.5px solid',
          borderColor: open ? '#86efac' : '#e5e7eb',
          cursor: 'pointer', transition: 'all 0.2s',
          fontSize: '13px', fontWeight: 600, color: '#374151',
          boxShadow: open ? '0 0 0 3px rgba(22,163,74,0.1)' : 'none',
        }}
        onMouseEnter={e => {
          if (!open) {
            (e.currentTarget as HTMLButtonElement).style.borderColor = '#86efac'
              ; (e.currentTarget as HTMLButtonElement).style.background = '#f0fdf4'
          }
        }}
        onMouseLeave={e => {
          if (!open) {
            (e.currentTarget as HTMLButtonElement).style.borderColor = '#e5e7eb'
              ; (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.7)'
          }
        }}
      >
        <span style={{ fontSize: '16px' }}>{current.flag}</span>
        <span>{current.native}</span>
        <svg
          width="12" height="12" viewBox="0 0 12 12" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round"
          style={{ transition: 'transform 0.2s', transform: open ? 'rotate(180deg)' : 'rotate(0deg)', color: '#6b7280', flexShrink: 0 }}
        >
          <polyline points="2 4 6 8 10 4" />
        </svg>
      </button>

      {/* Dropdown */}
      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 8px)', right: 0,
          background: '#fff', borderRadius: '16px',
          border: '1px solid #e5e7eb',
          boxShadow: '0 12px 40px rgba(0,0,0,0.12)',
          overflow: 'hidden', minWidth: '160px',
          zIndex: 200,
          animation: 'lt-pop 0.15s ease-out',
        }}>
          <style>{`
            @keyframes lt-pop {
              from { opacity: 0; transform: scale(0.95) translateY(-4px); }
              to   { opacity: 1; transform: scale(1)    translateY(0); }
            }
          `}</style>
          {LANGUAGES.map(lang => {
            const isActive = lang.code === i18n.language
            return (
              <button
                key={lang.code}
                onClick={() => change(lang.code)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  width: '100%', padding: '10px 16px',
                  border: 'none', background: isActive ? '#f0fdf4' : 'transparent',
                  cursor: 'pointer', textAlign: 'left',
                  transition: 'background 0.15s',
                  borderLeft: isActive ? '3px solid #16a34a' : '3px solid transparent',
                }}
                onMouseEnter={e => {
                  if (!isActive) (e.currentTarget as HTMLButtonElement).style.background = '#f9fafb'
                }}
                onMouseLeave={e => {
                  if (!isActive) (e.currentTarget as HTMLButtonElement).style.background = 'transparent'
                }}
              >
                <span style={{ fontSize: '18px' }}>{lang.flag}</span>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: isActive ? '#15803d' : '#111827' }}>
                    {lang.native}
                  </div>
                  <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '1px' }}>{lang.label}</div>
                </div>
                {isActive && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" style={{ marginLeft: 'auto', flexShrink: 0 }}>
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default LanguageToggle
