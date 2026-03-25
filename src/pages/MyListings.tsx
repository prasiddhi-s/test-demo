import React, { useEffect, useState } from 'react'
import API from '../api'
import { useTranslation } from 'react-i18next'

interface Listing {
  _id: string;
  title: string;
  cropType: string;
  quantity: number;
  unit: string;
  location?: string;
  status: 'available' | 'sold' | 'hidden' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
  suggestedPrice?: number;
  images?: string[];
  qualityScore?: number;
}

const STATUS_META: Record<string, { label: string; bg: string; text: string; dot: string }> = {
  available:        { label: 'Active',          bg: 'bg-emerald-50',  text: 'text-emerald-700', dot: 'bg-emerald-500' },
  APPROVED:         { label: 'Active',          bg: 'bg-emerald-50',  text: 'text-emerald-700', dot: 'bg-emerald-500' },
  sold:             { label: 'Sold',            bg: 'bg-slate-100',   text: 'text-slate-600',   dot: 'bg-slate-400' },
  hidden:           { label: 'Hidden',          bg: 'bg-gray-100',    text: 'text-gray-500',    dot: 'bg-gray-400' },
  PENDING_APPROVAL: { label: 'Pending Review',  bg: 'bg-amber-50',    text: 'text-amber-700',   dot: 'bg-amber-400' },
  REJECTED:         { label: 'Rejected',        bg: 'bg-red-50',      text: 'text-red-600',     dot: 'bg-red-500' },
}

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const m = STATUS_META[status] || { label: status, bg: 'bg-gray-100', text: 'text-gray-600', dot: 'bg-gray-400' }
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide ${m.bg} ${m.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${m.dot} ${status === 'PENDING_APPROVAL' ? 'animate-pulse' : ''}`}></span>
      {m.label}
    </span>
  )
}

const Row: React.FC<{ item: Listing; onChanged: () => void }> = ({ item, onChanged }) => {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(item.title)
  const [quantity, setQuantity] = useState<number>(item.quantity)
  const [unit, setUnit] = useState(item.unit)
  const [location, setLocation] = useState(item.location || '')
  const [status, setStatus] = useState<Listing['status']>(item.status)
  const [saving, setSaving] = useState(false)
  const { t } = useTranslation()

  const save = async () => {
    setSaving(true)
    try {
      await API.put(`/listings/${item._id}`, { title, quantity, unit, location, status })
      setEditing(false)
      onChanged()
    } finally {
      setSaving(false)
    }
  }
  const markSold = async () => { await API.post(`/listings/${item._id}/sold`); onChanged() }
  const del = async () => {
    if (window.confirm('Delete this listing?')) {
      await API.delete(`/listings/${item._id}`)
      onChanged()
    }
  }

  const qualityLabel = item.qualityScore !== undefined
    ? item.qualityScore >= 80 ? { text: 'Premium', cls: 'bg-emerald-100 text-emerald-700' }
    : item.qualityScore >= 50 ? { text: 'Standard', cls: 'bg-amber-100 text-amber-700' }
    : { text: 'Fair', cls: 'bg-orange-100 text-orange-700' }
    : null

  return (
    <div className="group bg-white rounded-3xl ring-1 ring-gray-100 shadow-sm hover:shadow-xl hover:ring-green-200 hover:-translate-y-0.5 transition-all duration-300 overflow-hidden flex flex-col">
      {/* Image */}
      <div className="relative overflow-hidden bg-gray-100" style={{ height: 180 }}>
        {item.images?.[0] ? (
          <img
            src={item.images[0].startsWith('http') ? item.images[0] : `${API.defaults.baseURL}${item.images[0]}`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            alt={item.title}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-5xl opacity-20">🌾</span>
          </div>
        )}
        {/* Overlay badges */}
        <div className="absolute top-3 left-3">
          <StatusBadge status={item.status} />
        </div>
        {qualityLabel && !editing && (
          <div className={`absolute top-3 right-3 px-2 py-1 rounded-full text-[10px] font-bold ${qualityLabel.cls}`}>
            {qualityLabel.text} {item.qualityScore}%
          </div>
        )}
        {item.status === 'sold' && (
          <div className="absolute inset-0 bg-black/30 backdrop-blur-[1px] flex items-center justify-center">
            <div className="bg-white/90 rounded-full px-4 py-1.5 text-xs font-bold text-gray-700">✓ Sold</div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col p-4 gap-3">
        {editing ? (
          <div className="space-y-2.5 flex-1">
            <input
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-green-400 outline-none bg-gray-50"
              value={title} onChange={e => setTitle(e.target.value)} placeholder="Title"
            />
            <div className="grid grid-cols-2 gap-2">
              <input type="number" className="border border-gray-200 rounded-xl px-3 py-2 text-sm bg-gray-50" value={quantity} onChange={e => setQuantity(Number(e.target.value))} />
              <input className="border border-gray-200 rounded-xl px-3 py-2 text-sm bg-gray-50" value={unit} onChange={e => setUnit(e.target.value)} placeholder="Unit" />
            </div>
            <input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-gray-50" placeholder="Location" value={location} onChange={e => setLocation(e.target.value)} />
            {['available', 'APPROVED', 'sold', 'hidden'].includes(item.status) && (
              <select className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-gray-50" value={status} onChange={e => setStatus(e.target.value as any)}>
                <option value="available">Active</option>
                <option value="sold">Sold</option>
                <option value="hidden">Hidden</option>
              </select>
            )}
            <div className="flex gap-2 pt-1">
              <button
                onClick={save} disabled={saving}
                className="flex-1 py-2.5 rounded-xl bg-green-600 text-white text-sm font-bold hover:bg-green-700 disabled:opacity-60 transition"
              >{saving ? 'Saving...' : t('app.save')}</button>
              <button onClick={() => setEditing(false)} className="flex-1 py-2.5 rounded-xl bg-gray-100 text-gray-600 text-sm font-bold hover:bg-gray-200 transition">{t('app.cancel')}</button>
            </div>
          </div>
        ) : (
          <>
            <div>
              <h3 className="font-bold text-gray-900 leading-tight truncate">{item.title}</h3>
              <span className="inline-block mt-1 text-[11px] font-bold px-2 py-0.5 bg-green-100 text-green-700 rounded-full">{item.cropType}</span>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-gray-50 rounded-2xl p-2.5">
                <div className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">Qty</div>
                <div className="text-sm font-bold text-gray-800">{item.quantity} <span className="text-gray-500 font-normal">{item.unit}</span></div>
              </div>
              <div className="bg-gray-50 rounded-2xl p-2.5">
                <div className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">Price</div>
                {item.suggestedPrice ? (
                  <div>
                    <div className="text-sm font-bold text-green-700">₹{(item.suggestedPrice / item.quantity).toFixed(0)}<span className="text-gray-400 font-normal text-[10px]">/{item.unit}</span></div>
                  </div>
                ) : (
                  <div className="text-sm text-gray-400 italic">–</div>
                )}
              </div>
            </div>

            {item.location && (
              <div className="text-xs text-gray-400 flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                {item.location}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2 mt-auto pt-1">
              {item.status !== 'sold' && (
                <button onClick={() => setEditing(true)} className="flex-1 py-2 rounded-xl bg-green-50 text-green-700 text-xs font-bold hover:bg-green-100 transition">
                  ✏️ {t('app.edit')}
                </button>
              )}
              {(item.status === 'available' || item.status === 'APPROVED') && (
                <button onClick={markSold} className="flex-1 py-2 rounded-xl bg-amber-50 text-amber-700 text-xs font-bold hover:bg-amber-100 transition">
                  ✓ {t('app.markSold')}
                </button>
              )}
              <button onClick={del} className="py-2 px-3 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition text-sm">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

const MyListings: React.FC = () => {
  const [items, setItems] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const { t } = useTranslation()

  const load = () => {
    setLoading(true)
    API.get('/my/listings').then(({ data }) => setItems(data)).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const counts = {
    active: items.filter(i => i.status === 'available' || i.status === 'APPROVED').length,
    pending: items.filter(i => i.status === 'PENDING_APPROVAL').length,
    sold: items.filter(i => i.status === 'sold').length,
  }

  return (
    <div className="min-h-full bg-gradient-to-br from-slate-50 via-green-50/20 to-emerald-50/10">
      {/* Page Header */}
      <div className="bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-2xl shadow-lg shadow-green-200">
                📋
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{t('app.myListings')}</h1>
                <p className="text-sm text-gray-500 mt-0.5">Manage your crops and track live status</p>
              </div>
            </div>
            {/* Stats pills */}
            {!loading && items.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>{counts.active} Active
                </span>
                {counts.pending > 0 && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 text-amber-700 text-xs font-bold">
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>{counts.pending} Pending
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 text-gray-600 text-xs font-bold">
                  <span className="w-2 h-2 rounded-full bg-gray-400"></span>{counts.sold} Sold
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 pb-20">
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white rounded-3xl ring-1 ring-gray-100 overflow-hidden animate-pulse">
                <div className="h-44 bg-gray-100"></div>
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-gray-100 rounded-full w-3/4"></div>
                  <div className="h-3 bg-gray-100 rounded-full w-1/3"></div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="h-10 bg-gray-50 rounded-xl"></div>
                    <div className="h-10 bg-gray-50 rounded-xl"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 bg-white rounded-3xl ring-1 ring-gray-100 shadow-sm">
            <div className="w-24 h-24 rounded-full bg-green-50 flex items-center justify-center text-4xl mb-6 shadow-inner">🍂</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">{t('app.noListingsYet')}</h3>
            <p className="text-gray-500 text-sm">Start by uploading your first harvest!</p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map(it => <Row key={it._id} item={it} onChanged={load} />)}
          </div>
        )}
      </div>
    </div>
  )
}

export default MyListings
