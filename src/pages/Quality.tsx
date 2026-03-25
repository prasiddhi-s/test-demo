import React, { useState } from 'react'
import API from '../api'
import { useTranslation } from 'react-i18next'

const Quality: React.FC = () => {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<any>(null)
  const [dragOver, setDragOver] = useState(false)
  const { t } = useTranslation()

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    setResult(null); setError(null); setFile(f || null)
    if (f) setPreview(URL.createObjectURL(f))
    else setPreview(null)
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false)
    const f = e.dataTransfer.files?.[0]
    if (!f) return
    setResult(null); setError(null); setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const analyze = async () => {
    if (!file) return
    setLoading(true); setError(null); setResult(null)
    try {
      const form = new FormData()
      form.append('image', file)
      const { data } = await API.post('/quality/analyze', form, { headers: { 'Content-Type': 'multipart/form-data' } })
      setResult(data)
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || t('quality.error'))
    } finally {
      setLoading(false)
    }
  }

  const normalizeTo100 = (scores: Record<string, number> | undefined | null) => {
    if (!scores) return {} as Record<string, number>
    const entries = Object.entries(scores)
    const sum = entries.reduce((acc, [, v]) => acc + (typeof v === 'number' ? v : 0), 0)
    if (!sum) return Object.fromEntries(entries.map(([k]) => [k, 0])) as Record<string, number>
    const raw = entries.map(([k, v]) => [k, (v / sum) * 100] as const)
    const rounded = raw.map(([k, v]) => [k, Math.round(v)] as const)
    const diff = 100 - rounded.reduce((acc, [, v]) => acc + v, 0)
    if (diff !== 0) {
      const adjustKey = raw.map(([k, v]) => ({ k, frac: v - Math.floor(v) })).sort((a, b) => b.frac - a.frac)[0]?.k
      return Object.fromEntries(rounded.map(([k, v]) => [k, k === adjustKey ? v + diff : v])) as Record<string, number>
    }
    return Object.fromEntries(rounded) as Record<string, number>
  }

  const qualityMeta = (qual: string) => {
    const q = (qual || '').toLowerCase()
    if (q === 'fresh' || q.includes('fresh') || q.includes('good/fresh')) return { emoji: '✅', color: 'text-emerald-700', bg: 'bg-emerald-50', ring: 'ring-emerald-200', bar: 'bg-emerald-500', label: 'Fresh' }
    if (q === 'good' || q.includes('rotten/spoiled')) return { emoji: '⚠️', color: 'text-amber-700', bg: 'bg-amber-50', ring: 'ring-amber-200', bar: 'bg-amber-500', label: 'Good' }
    return { emoji: '🚫', color: 'text-red-700', bg: 'bg-red-50', ring: 'ring-red-200', bar: 'bg-red-500', label: 'Rotten' }
  }

  const meta = result?.final_quality ? qualityMeta(result.final_quality) : null

  const barColors: Record<string, string> = {
    'Fresh': 'bg-emerald-500',
    'Good': 'bg-amber-500',
    'Rotten': 'bg-red-500',
    // legacy label fallbacks
    'Good/Fresh': 'bg-emerald-500',
    'Rotten/Spoiled': 'bg-amber-500',
    'Completely Bad/Decomposed': 'bg-red-500',
  }

  return (
    <div className="min-h-full bg-gradient-to-br from-slate-50 via-green-50/30 to-emerald-50/20">
      {/* Page Header */}
      <div className="bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-5xl mx-auto px-6 py-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center text-2xl shadow-lg shadow-emerald-200">
              🔬
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{t('quality.title')}</h1>
              <p className="text-sm text-gray-500 mt-0.5">AI-powered crop quality analysis using Vision Transformers & U-Net segmentation</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 pb-20">
        <div className="grid lg:grid-cols-2 gap-8">

          {/* Left: Upload Panel */}
          <div className="space-y-5">
            {/* Drop Zone */}
            <div
              className={`relative group rounded-3xl transition-all duration-300 overflow-hidden ${dragOver ? 'ring-4 ring-green-400 ring-offset-2 scale-[1.01]' : 'ring-1 ring-gray-200 hover:ring-green-300'}`}
              onDragOver={e => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
            >
              <input
                type="file"
                accept="image/*"
                onChange={onFile}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div className={`p-10 text-center transition-all duration-300 ${file ? 'bg-green-50' : dragOver ? 'bg-green-50/70' : 'bg-white hover:bg-gray-50/50'}`}>
                {file ? (
                  <div className="space-y-3">
                    <div className="w-16 h-16 mx-auto bg-green-100 rounded-2xl flex items-center justify-center">
                      <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </div>
                    <div className="font-semibold text-green-800 text-sm truncate max-w-xs mx-auto">{file.name}</div>
                    <div className="text-xs text-green-600">{(file.size / 1024).toFixed(0)} KB · Click to replace</div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="w-16 h-16 mx-auto bg-gray-100 rounded-2xl flex items-center justify-center group-hover:bg-green-100 transition-colors">
                      <svg className="w-8 h-8 text-gray-400 group-hover:text-green-600 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    </div>
                    <div className="font-semibold text-gray-700 group-hover:text-green-700 transition-colors">{t('quality.dropHint') || 'Drop your crop image here'}</div>
                    <div className="text-xs text-gray-400">JPG, PNG, WEBP supported · Click or drag & drop</div>
                  </div>
                )}
              </div>
            </div>

            {/* Analyze Button */}
            <button
              type="button"
              disabled={!file || loading}
              onClick={analyze}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold text-base shadow-lg shadow-green-200 hover:shadow-xl hover:shadow-green-300 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-40 disabled:scale-100 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                  {t('quality.analyzing')}
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  {t('quality.analyze')}
                </>
              )}
            </button>

            {/* Error */}
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-sm font-medium flex items-start gap-3">
                <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                {error}
              </div>
            )}

            {/* How it works */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <h3 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                <span className="text-base">💡</span> How It Works
              </h3>
              <div className="space-y-3">
                {[
                  { step: '01', text: 'Upload a clear photo of your produce', icon: '📷' },
                  { step: '02', text: 'Vision Transformer classifies quality in seconds', icon: '🤖' },
                  { step: '03', text: 'U-Net segments and highlights problem areas', icon: '🔍' },
                  { step: '04', text: 'Get price recommendation based on quality', icon: '💰' },
                ].map(s => (
                  <div key={s.step} className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-full bg-green-100 text-green-700 text-xs font-bold flex items-center justify-center flex-shrink-0">{s.step}</div>
                    <div className="text-sm text-gray-600 pt-0.5">{s.icon} {s.text}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Preview + Results */}
          <div className="space-y-5">
            {/* Image Preview */}
            {preview ? (
              <div className="space-y-4">
                <div className="relative rounded-3xl overflow-hidden shadow-lg ring-1 ring-gray-200 group bg-gray-100">
                  <img src={preview} className="w-full h-64 object-cover" alt="Original" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                    <span className="text-white font-medium text-sm bg-black/50 px-3 py-1 rounded-full">Original Image</span>
                  </div>
                  {loading && (
                    <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center">
                      <div className="text-center">
                        <div className="w-12 h-12 mx-auto border-4 border-green-600 border-t-transparent rounded-full animate-spin mb-3"></div>
                        <div className="text-sm font-semibold text-green-700">Analyzing...</div>
                      </div>
                    </div>
                  )}
                </div>
                {result?.mask_png_base64 && (
                  <div className="relative rounded-3xl overflow-hidden shadow-lg ring-1 ring-gray-200">
                    <img src={`data:image/png;base64,${result.mask_png_base64}`} className="w-full h-48 object-cover bg-white" alt="Segmentation Mask" />
                    <div className="absolute top-3 left-3 bg-black/70 text-white text-xs font-bold px-3 py-1.5 rounded-full backdrop-blur-sm flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></div>
                      AI Segmentation Map
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-64 bg-white rounded-3xl ring-1 ring-gray-200 flex flex-col items-center justify-center text-gray-300 gap-3">
                <svg className="w-14 h-14" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                <span className="text-sm font-medium">Image preview will appear here</span>
              </div>
            )}

            {/* Results Panel */}
            {result && meta && (
              <div className="bg-white rounded-3xl ring-1 ring-gray-100 shadow-sm overflow-hidden">
                {/* Quality Banner */}
                <div className={`px-6 py-5 ${meta.bg} border-b border-gray-100`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1">{t('quality.finalQuality')}</div>
                      <div className={`text-2xl font-extrabold ${meta.color} flex items-center gap-2`}>
                        <span>{meta.emoji}</span>
                        {meta.label || result.final_quality}
                      </div>
                    </div>
                    {typeof result.suggestedPricePerKg === 'number' && (
                      <div className="text-right">
                        <div className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1">{t('quality.suggestedPrice')}</div>
                        <div className="text-2xl font-extrabold text-gray-900">₹{result.suggestedPricePerKg}<span className="text-sm font-normal text-gray-400">/kg</span></div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Score Breakdown */}
                {result.vit_class && (
                  <div className="px-6 py-5">
                    <div className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-4">{t('quality.breakdown')}</div>
                    <div className="space-y-4">
                      {(() => {
                        const orderKeys = ['Fresh', 'Good', 'Rotten'] as const
                        // Support legacy keys from old ML model
                        const legacyMap: Record<string, string> = {
                          'Good/Fresh': 'Fresh',
                          'Rotten/Spoiled': 'Good',
                          'Completely Bad/Decomposed': 'Rotten',
                        }
                        const normalizedScores: Record<string, number> = {}
                        for (const [k, v] of Object.entries(result.final_scores || result.vit_class?.scores || {})) {
                          const mapped = legacyMap[k] || k
                          normalizedScores[mapped] = (normalizedScores[mapped] || 0) + (v as number)
                        }
                        const normalized = normalizeTo100(normalizedScores)
                        const labelFor = (key: string) => {
                          if (key === 'Good/Fresh') return t('quality.class.good')
                          if (key === 'Rotten/Spoiled') return t('quality.class.rotten')
                          if (key === 'Completely Bad/Decomposed') return t('quality.class.bad')
                          return key
                        }
                        return orderKeys.map((key) => {
                          const val = normalized[key] ?? 0
                          const displayLabel = key === 'Fresh' ? '✅ Fresh' : key === 'Good' ? '⚠️ Good' : '🚫 Rotten'
                          return (
                            <div key={key}>
                              <div className="flex justify-between items-center mb-1.5">
                                <span className="text-sm font-medium text-gray-700">{displayLabel}</span>
                                <span className="text-sm font-bold text-gray-900">{val}%</span>
                              </div>
                              <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-700 ease-out ${barColors[key] || 'bg-gray-400'}`}
                                  style={{ width: `${val}%` }}
                                ></div>
                              </div>
                            </div>
                          )
                        })
                      })()}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Quality
