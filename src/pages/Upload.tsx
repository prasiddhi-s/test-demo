import React, { useState, useEffect } from 'react'
import API from '../api'
import { useTranslation } from 'react-i18next'
import PriceTrendChart from '../components/PriceTrendChart'
import axios from 'axios'

interface APIMarketData {
  state: string; district: string; market: string; commodity: string;
  variety: string; arrival_date: string; min_price: string; max_price: string; modal_price: string;
}

const VEGETABLES = ['Tomato', 'Potato', 'Onion', 'Carrot', 'Spinach']
const FRUITS = ['Banana', 'Apple', 'Orange', 'Mango', 'Grapes']
const CROP_ICONS: Record<string, string> = {
  Tomato: '🍅', Potato: '🥔', Onion: '🧅', Carrot: '🥕', Spinach: '🥬',
  Banana: '🍌', Apple: '🍎', Orange: '🍊', Mango: '🥭', Grapes: '🍇',
}

const Upload: React.FC = () => {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<'Vegetables' | 'Fruits'>('Vegetables')
  const [cropType, setCropType] = useState('Tomato')
  const [quantity, setQuantity] = useState<number>(0)
  const [files, setFiles] = useState<FileList | null>(null)
  const [filePreview, setFilePreview] = useState<string | null>(null)
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null)
  const [selectedState, setSelectedState] = useState('')
  const [districts, setDistricts] = useState<string[]>([])
  const [selectedDistrict, setSelectedDistrict] = useState('')
  const [priceHistory, setPriceHistory] = useState<any[]>([])
  const [currentPrice, setCurrentPrice] = useState<{ min: number; max: number; avg: number } | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [analysisResult, setAnalysisResult] = useState<{ qualityScore: number; suggestedPrice: number; finalQuality: string } | null>(null)
  const [allApiData, setAllApiData] = useState<APIMarketData[]>([])
  const [statesList, setStatesList] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)

  const { t } = useTranslation()
  const options = category === 'Vegetables' ? VEGETABLES : FRUITS

  useEffect(() => { fetchMarketData() }, [])
  useEffect(() => {
    if (selectedState && allApiData.length > 0) {
      const dists = Array.from(new Set(allApiData.filter(d => d.state === selectedState).map(d => d.district))).sort()
      setDistricts(dists); setSelectedDistrict('')
    }
  }, [selectedState, allApiData])
  useEffect(() => { updatePriceInfo() }, [selectedState, selectedDistrict, cropType, allApiData])

  const fetchMarketData = async () => {
    try {
      const apiKey = "579b464db66ec23bdd0000017b0679cf676649af678aa15a1ef6b6aa"
      const response = await axios.get(`https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=${apiKey}&format=json&limit=2000`)
      if (response.data?.records) {
        const records: APIMarketData[] = response.data.records
        setAllApiData(records)
        setStatesList(Array.from(new Set(records.map(r => r.state))).sort())
      }
    } catch (e) { console.error("Failed to fetch market data", e) }
  }

  const updatePriceInfo = () => {
    if (!selectedState || !allApiData.length) return
    let filtered = allApiData.filter(item =>
      item.state === selectedState && item.commodity.toLowerCase().includes(cropType.toLowerCase())
    )
    if (selectedDistrict) filtered = filtered.filter(item => item.district === selectedDistrict)
    if (filtered.length === 0) { setCurrentPrice(null); setPriceHistory([]); return }
    filtered.sort((a, b) => new Date(a.arrival_date).getTime() - new Date(b.arrival_date).getTime())
    const latest = filtered[filtered.length - 1]
    setCurrentPrice({ avg: Number(latest.modal_price) / 100, min: Number(latest.min_price) / 100, max: Number(latest.max_price) / 100 })
    setPriceHistory(filtered.map(item => ({
      date: item.arrival_date, minPrice: Number(item.min_price) / 100,
      maxPrice: Number(item.max_price) / 100, avgPrice: Number(item.modal_price) / 100
    })))
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files
    if (!selectedFiles || selectedFiles.length === 0) return
    setFiles(selectedFiles)
    setFilePreview(URL.createObjectURL(selectedFiles[0]))
    setAnalyzing(true)
    const fd = new FormData()
    fd.append('cropName', cropType)
    fd.append('images', selectedFiles[0])
    try {
      const { data } = await API.post('/api/listings/analyze', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      // Use price assigned by server (Fresh=max, Good=avg, Rotten=min)
      // Fall back to client-side market data if server had no price data
      const label: string = data.finalQuality || 'Good'
      let suggested = data.suggestedPrice
      if (!suggested || suggested === 0) {
        const prices = currentPrice || { min: 0, max: 0, avg: 0 }
        if (label === 'Fresh') suggested = prices.max > 0 ? prices.max : prices.avg * 1.2
        else if (label === 'Good') suggested = prices.avg
        else suggested = prices.min > 0 ? prices.min : prices.avg * 0.8
      }
      setAnalysisResult({ qualityScore: data.qualityScore, suggestedPrice: suggested, finalQuality: label })
    } catch (e) { console.error("Analysis failed", e) }
    finally { setAnalyzing(false) }
  }

  const gradeInfo = (finalQuality: string) => {
    const q = (finalQuality || '').toLowerCase()
    if (q === 'fresh' || q.includes('fresh')) return { label: '✅ Fresh', color: 'text-emerald-700', bg: 'bg-emerald-50', ring: 'ring-emerald-200', bar: 'bg-emerald-500', tier: 'Maximum Market Price', emoji: '⭐' }
    if (q === 'good' || q.includes('good')) return { label: '⚠️ Good', color: 'text-amber-700', bg: 'bg-amber-50', ring: 'ring-amber-200', bar: 'bg-amber-500', tier: 'Average Market Price', emoji: '✅' }
    return { label: '🚫 Rotten', color: 'text-red-700', bg: 'bg-red-50', ring: 'ring-red-200', bar: 'bg-red-500', tier: 'Minimum Market Price', emoji: '⚠️' }
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    const fd = new FormData()
    fd.append('title', title)
    fd.append('cropType', cropType)
    fd.append('quantity', String(quantity))
    fd.append('location', `${selectedDistrict}, ${selectedState}`)
    if (analysisResult) {
      fd.append('suggestedPrice', String(analysisResult.suggestedPrice * quantity))
      fd.append('qualityScore', String(analysisResult.qualityScore))
      fd.append('qualityLabel', analysisResult.finalQuality)
      fd.append('marketPriceSnapshot', String(currentPrice?.avg || 0))
    }
    if (files) Array.from(files).forEach(f => fd.append('images', f))
    try {
      await API.post('/api/listings/create', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      setMsg({ text: 'Listing submitted for review! An admin will approve it shortly.', ok: true })
      setTitle(''); setQuantity(0); setFiles(null); setFilePreview(null); setAnalysisResult(null)
      setTimeout(() => setMsg(null), 6000)
    } catch (e: any) {
      setMsg({ text: e?.response?.data?.message || t('app.error') || 'Error', ok: false })
    } finally { setSubmitting(false) }
  }

  return (
    <div className="min-h-full bg-gradient-to-br from-slate-50 via-green-50/20 to-emerald-50/10">
      {/* Page Header */}
      <div className="bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-2xl shadow-lg shadow-green-200">
              📤
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{t('app.uploadListing')}</h1>
              <p className="text-sm text-gray-500 mt-0.5">AI-powered quality analysis & smart market pricing</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8 pb-20">
        <div className="grid lg:grid-cols-5 gap-8">

          {/* ── Left Column: Form (3/5 width) ── */}
          <div className="lg:col-span-3 space-y-6">

            {/* Success / Error message */}
            {msg && (
              <div className={`flex items-start gap-3 p-4 rounded-2xl border text-sm font-medium ${msg.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-700'}`}>
                <span className="text-base">{msg.ok ? '✅' : '🚫'}</span>
                {msg.text}
              </div>
            )}

            <form onSubmit={submit} className="space-y-5">
              {/* Listing Title */}
              <div className="bg-white rounded-3xl ring-1 ring-gray-100 shadow-sm p-6 space-y-4">
                <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-green-600 text-white text-[10px] font-bold flex items-center justify-center">1</span>
                  Listing Details
                </h2>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5">{t('app.titleLabel') || 'Title'}</label>
                  <input
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-green-400/50 focus:border-green-400 focus:bg-white transition-all outline-none"
                    placeholder="e.g. Fresh Organic Tomatoes"
                    value={title} onChange={e => setTitle(e.target.value)} required
                  />
                </div>

                {/* Category + Crop */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5">Category</label>
                    <select
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-green-400/50 outline-none"
                      value={category}
                      onChange={e => { const v = e.target.value as 'Vegetables' | 'Fruits'; setCategory(v); setCropType(v === 'Vegetables' ? 'Tomato' : 'Banana') }}
                    >
                      <option value="Vegetables">{t('categories.vegetables')}</option>
                      <option value="Fruits">{t('categories.fruits')}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5">Crop Type</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base">{CROP_ICONS[cropType] || '🌾'}</span>
                      <select
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-9 pr-4 py-3 text-sm focus:ring-2 focus:ring-green-400/50 outline-none appearance-none"
                        value={cropType} onChange={e => setCropType(e.target.value)}
                      >
                        {options.map(opt => <option key={opt} value={opt}>{t(`crops.${opt}`)}</option>)}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Quantity */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5">Quantity (kg)</label>
                  <input
                    type="number"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-green-400/50 focus:border-green-400 focus:bg-white transition-all outline-none"
                    placeholder="0" value={quantity} onChange={e => setQuantity(Number(e.target.value))} min="1" required
                  />
                </div>
              </div>

              {/* Location */}
              <div className="bg-white rounded-3xl ring-1 ring-gray-100 shadow-sm p-6 space-y-4">
                <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-green-600 text-white text-[10px] font-bold flex items-center justify-center">2</span>
                  Location
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5">State</label>
                    <select
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-green-400/50 outline-none"
                      value={selectedState} onChange={e => setSelectedState(e.target.value)} required
                    >
                      <option value="">Select State</option>
                      {statesList.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5">District</label>
                    <select
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-green-400/50 outline-none disabled:opacity-50"
                      value={selectedDistrict} onChange={e => setSelectedDistrict(e.target.value)} disabled={!selectedState}
                    >
                      <option value="">Select District</option>
                      {districts.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Image Upload & AI Analysis */}
              <div className="bg-white rounded-3xl ring-1 ring-gray-100 shadow-sm p-6 space-y-4">
                <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-green-600 text-white text-[10px] font-bold flex items-center justify-center">3</span>
                  Photos & AI Analysis
                </h2>

                {/* Drop Zone */}
                <div className="relative group">
                  <input
                    type="file" multiple onChange={handleImageUpload} accept="image/*" required={!files}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <div className={`border-2 border-dashed rounded-2xl transition-all duration-300 overflow-hidden ${files ? 'border-green-400 bg-green-50/50' : 'border-gray-200 hover:border-green-300 hover:bg-gray-50 bg-gray-50/50'}`}>
                    {analyzing ? (
                      <div className="p-8 flex flex-col items-center gap-3">
                        <div className="relative">
                          <div className="w-16 h-16 rounded-full border-4 border-green-200 border-t-green-600 animate-spin"></div>
                          <div className="absolute inset-0 flex items-center justify-center text-xl">🤖</div>
                        </div>
                        <div className="text-sm font-bold text-green-700">Analyzing quality with AI...</div>
                        <div className="text-xs text-gray-400">Running Vision Transformer model</div>
                      </div>
                    ) : filePreview ? (
                      <div className="relative">
                        <img src={filePreview} className="w-full h-40 object-cover" alt="Preview" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-4">
                          <div className="text-white text-sm font-medium">
                            {files?.length} photo{files && files.length > 1 ? 's' : ''} selected · Click to change
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-8 flex flex-col items-center gap-3 text-center">
                        <div className="w-14 h-14 rounded-2xl bg-green-100 group-hover:bg-green-200 transition-colors flex items-center justify-center text-2xl">
                          📷
                        </div>
                        <div className="font-semibold text-gray-700 text-sm">Upload photos of your produce</div>
                        <div className="text-xs text-gray-400">AI will instantly analyze quality & suggest price</div>
                      </div>
                    )}
                  </div>
                </div>

                {/* AI Analysis Result */}
                {analysisResult && (() => {
                  const g = gradeInfo(analysisResult.finalQuality)
                  return (
                    <div className={`rounded-2xl ring-2 ${g.ring} ${g.bg} p-4`}>
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-0.5">AI Quality Assessment</div>
                          <div className={`text-lg font-extrabold ${g.color} flex items-center gap-1.5`}>
                            {g.emoji} {g.label}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-0.5">Suggested (per kg)</div>
                          <div className={`text-2xl font-extrabold ${g.color}`}>₹{Number(analysisResult.suggestedPrice).toFixed(2)}</div>
                        </div>
                      </div>

                      {/* Score bar */}
                      <div className="mb-2">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-gray-500">Quality Score</span>
                          <span className="font-bold text-gray-700">{Math.round(analysisResult.qualityScore)}/100</span>
                        </div>
                        <div className="h-2 bg-white/60 rounded-full overflow-hidden">
                          <div className={`h-full ${g.bar} rounded-full transition-all duration-700`} style={{ width: `${analysisResult.qualityScore}%` }}></div>
                        </div>
                      </div>
                      <div className={`text-[11px] font-semibold ${g.color}`}>Price tier: {g.tier}</div>
                    </div>
                  )
                })()}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={analyzing || !files || !selectedState || !analysisResult || submitting}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold text-base shadow-lg shadow-green-200 hover:shadow-xl hover:shadow-green-300 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:scale-100 flex items-center justify-center gap-3"
              >
                {submitting ? (
                  <>
                    <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                    Submitting...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                    Approve Price & Submit Listing
                  </>
                )}
              </button>
              {!analysisResult && files && !analyzing && (
                <p className="text-center text-xs text-amber-600 font-medium">⚠️ Waiting for AI analysis to complete before submitting</p>
              )}
            </form>
          </div>

          {/* ── Right Column: Market Intelligence (2/5 width) ── */}
          <div className="lg:col-span-2 space-y-5">

            {/* Live Prices Card */}
            <div className="bg-white rounded-3xl ring-1 ring-gray-100 shadow-sm overflow-hidden">
              <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-5 py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-white/70 text-xs font-bold uppercase tracking-wider">Live Market Rate</div>
                    <div className="text-white font-bold text-lg mt-0.5">
                      {CROP_ICONS[cropType]} {cropType}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-white/70 text-xs">{selectedDistrict || selectedState || 'Select location'}</div>
                    <div className="text-white/80 text-xs mt-0.5">{new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</div>
                  </div>
                </div>
              </div>

              <div className="p-5">
                {selectedState ? (
                  <>
                    {currentPrice ? (
                      <div className="grid grid-cols-3 gap-3 mb-5">
                        <div className="bg-gray-50 p-3 rounded-2xl text-center">
                          <div className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mb-1">Min</div>
                          <div className="text-base font-bold text-gray-800">₹{currentPrice.min.toFixed(0)}</div>
                        </div>
                        <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-3 rounded-2xl text-center ring-2 ring-green-200 scale-105 shadow-md shadow-green-100">
                          <div className="text-[9px] text-green-100 font-bold uppercase tracking-widest mb-1">Avg</div>
                          <div className="text-base font-bold text-white">₹{currentPrice.avg.toFixed(0)}</div>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-2xl text-center">
                          <div className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mb-1">Max</div>
                          <div className="text-base font-bold text-gray-800">₹{currentPrice.max.toFixed(0)}</div>
                        </div>
                      </div>
                    ) : (
                      <div className="py-6 text-center text-sm text-gray-400 bg-gray-50 rounded-2xl mb-5">
                        No data for {cropType} in {selectedDistrict || selectedState}
                      </div>
                    )}
                    <div className="h-52">
                      {priceHistory.length > 0
                        ? <PriceTrendChart data={priceHistory} />
                        : <div className="h-full flex items-center justify-center text-gray-300 text-sm">No trend data available</div>
                      }
                    </div>
                  </>
                ) : (
                  <div className="py-10 flex flex-col items-center gap-3 text-center">
                    <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-2xl">📍</div>
                    <div className="text-sm text-gray-500 font-medium">Select your state to view live market prices</div>
                  </div>
                )}
                <p className="mt-4 text-[11px] text-center text-gray-400">Prices from Agmarknet · data.gov.in</p>
              </div>
            </div>

            {/* Tips Card */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl ring-1 ring-blue-100 p-5">
              <h3 className="text-sm font-bold text-blue-900 mb-4 flex items-center gap-2">
                <span>💡</span> Review Process
              </h3>
              <div className="space-y-3">
                {[
                  { icon: '📸', text: 'Upload clear, well-lit photos for a higher quality score' },
                  { icon: '🤖', text: 'AI suggests price based on quality + live market rates' },
                  { icon: '🧑‍💼', text: 'Admin reviews and approves within 24 hours' },
                  { icon: '✅', text: 'Listing goes live to buyers after approval' },
                ].map((tip, i) => (
                  <div key={i} className="flex items-start gap-3 text-xs text-blue-800/80">
                    <span className="text-base flex-shrink-0">{tip.icon}</span>
                    <span>{tip.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

export default Upload
