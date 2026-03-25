import React, { useState, useEffect, useMemo } from 'react';
import API from '../api';
import { useTranslation } from 'react-i18next';

interface MarketData {
    state: string;
    district: string;
    market: string;
    commodity: string;
    variety: string;
    arrival_date: string;
    min_price: string;
    max_price: string;
    modal_price: string;
}

const toRupees = (val: string) => (Number(val) / 100).toFixed(2);

// Price range bar: shows where modal sits between min and max
const PriceRangeBar: React.FC<{ min: number; max: number; modal: number }> = ({ min, max, modal }) => {
    const range = max - min || 1;
    const pct = Math.round(((modal - min) / range) * 100);
    const color = pct > 66 ? '#16a34a' : pct > 33 ? '#f59e0b' : '#ef4444';
    return (
        <div className="mp-range-wrap">
            <div className="mp-range-bar">
                <div className="mp-range-fill" style={{ width: `${pct}%`, background: color }} />
                <div className="mp-range-dot" style={{ left: `${pct}%`, borderColor: color }} />
            </div>
            <div className="mp-range-labels">
                <span>₹{(min / 100).toFixed(0)}</span>
                <span style={{ color }}>₹{(modal / 100).toFixed(0)}</span>
                <span>₹{(max / 100).toFixed(0)}</span>
            </div>
        </div>
    );
};

// Commodity badge colors
const commodityColor = (name: string) => {
    const hash = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
    const palettes = [
        { bg: '#dcfce7', text: '#15803d' },
        { bg: '#fef9c3', text: '#a16207' },
        { bg: '#ede9fe', text: '#6d28d9' },
        { bg: '#fee2e2', text: '#b91c1c' },
        { bg: '#dbeafe', text: '#1d4ed8' },
        { bg: '#ffedd5', text: '#c2410c' },
        { bg: '#fce7f3', text: '#be185d' },
        { bg: '#cffafe', text: '#0e7490' },
    ];
    return palettes[hash % palettes.length];
};

const StatCard: React.FC<{ icon: string; label: string; value: string | number; sub?: string; color: string }> = ({ icon, label, value, sub, color }) => (
    <div className="mp-stat-card">
        <div className="mp-stat-icon" style={{ background: color + '22', color }}>
            <span>{icon}</span>
        </div>
        <div className="mp-stat-body">
            <div className="mp-stat-value">{value}</div>
            <div className="mp-stat-label">{label}</div>
            {sub && <div className="mp-stat-sub">{sub}</div>}
        </div>
    </div>
);

const MarketPrices: React.FC = () => {
    const [data, setData] = useState<MarketData[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { t } = useTranslation();

    const [searchTerm, setSearchTerm] = useState('');
    const [filterState, setFilterState] = useState('');
    const [filterDistrict, setFilterDistrict] = useState('');
    const [filterCommodity, setFilterCommodity] = useState('');
    const [sortField, setSortField] = useState<'modal_price' | 'commodity' | 'state'>('modal_price');
    const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
    const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

    const fetchData = async () => {
        setLoading(true);
        setError('');
        const apiKey = '579b464db66ec23bdd0000018a744841a4a64156517a6b08b620cc6a';
        try {
            const response = await API.get(`/api/listings/market-prices?apiKey=${apiKey}&limit=2000`);
            if (response.data && response.data.records) {
                const sorted = response.data.records.sort((a: any, b: any) =>
                    new Date(b.arrival_date).getTime() - new Date(a.arrival_date).getTime()
                );
                setData(sorted);
            } else {
                setError('No data found.');
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to fetch market prices.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const uniqueStates = useMemo(() => Array.from(new Set(data.map(i => i.state))).sort(), [data]);
    const uniqueDistricts = useMemo(() => Array.from(new Set(data.map(i => i.district))).sort(), [data]);
    const uniqueCommodities = useMemo(() => Array.from(new Set(data.map(i => i.commodity))).sort(), [data]);

    const filteredData = useMemo(() => {
        const term = searchTerm.toLowerCase();
        let result = data.filter(item =>
            (item.state.toLowerCase().includes(term) ||
                item.district.toLowerCase().includes(term) ||
                item.market.toLowerCase().includes(term) ||
                item.commodity.toLowerCase().includes(term) ||
                item.variety.toLowerCase().includes(term)) &&
            (!filterState || item.state.toLowerCase().includes(filterState.toLowerCase())) &&
            (!filterDistrict || item.district.toLowerCase().includes(filterDistrict.toLowerCase())) &&
            (!filterCommodity || item.commodity.toLowerCase().includes(filterCommodity.toLowerCase()))
        );
        result = [...result].sort((a, b) => {
            let av: any = sortField === 'modal_price' ? Number(a[sortField]) : a[sortField];
            let bv: any = sortField === 'modal_price' ? Number(b[sortField]) : b[sortField];
            if (sortDir === 'asc') return av > bv ? 1 : -1;
            return av < bv ? 1 : -1;
        });
        return result;
    }, [data, searchTerm, filterState, filterDistrict, filterCommodity, sortField, sortDir]);

    // Stats
    const avgModal = useMemo(() => {
        if (!filteredData.length) return 0;
        return filteredData.reduce((s, i) => s + Number(i.modal_price), 0) / filteredData.length / 100;
    }, [filteredData]);
    const maxItem = useMemo(() => filteredData.reduce((m, i) => Number(i.modal_price) > Number(m?.modal_price || 0) ? i : m, filteredData[0]), [filteredData]);
    const minItem = useMemo(() => filteredData.reduce((m, i) => Number(i.modal_price) < Number(m?.modal_price || Infinity) ? i : m, filteredData[0]), [filteredData]);

    const handleSort = (field: typeof sortField) => {
        if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
        else { setSortField(field); setSortDir('desc'); }
    };

    const SortIcon = ({ field }: { field: typeof sortField }) => (
        <span className="mp-sort-icon">{sortField === field ? (sortDir === 'desc' ? '↓' : '↑') : '⇅'}</span>
    );

    const todayFormatted = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });

    return (
        <>
            <style>{`
                .mp-root {
                    min-height: 100vh;
                    background: linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 40%, #f0f9ff 100%);
                    padding: 0 0 48px 0;
                    font-family: 'Inter', 'Segoe UI', sans-serif;
                }
                .mp-hero {
                    background: linear-gradient(135deg, #14532d 0%, #15803d 50%, #065f46 100%);
                    padding: 40px 32px 80px;
                    position: relative;
                    overflow: hidden;
                }
                .mp-hero::before {
                    content: '';
                    position: absolute;
                    top: -60px; right: -60px;
                    width: 240px; height: 240px;
                    border-radius: 50%;
                    background: rgba(255,255,255,0.06);
                }
                .mp-hero::after {
                    content: '';
                    position: absolute;
                    bottom: -80px; left: -40px;
                    width: 300px; height: 300px;
                    border-radius: 50%;
                    background: rgba(255,255,255,0.04);
                }
                .mp-hero-inner { max-width: 1280px; margin: 0 auto; position: relative; z-index: 1; }
                .mp-hero-badge {
                    display: inline-flex; align-items: center; gap: 6px;
                    background: rgba(255,255,255,0.15);
                    border: 1px solid rgba(255,255,255,0.25);
                    border-radius: 20px;
                    padding: 4px 14px;
                    font-size: 12px; font-weight: 600; color: #bbf7d0;
                    margin-bottom: 16px; letter-spacing: 0.5px;
                }
                .mp-hero-badge span { width: 8px; height: 8px; background: #4ade80; border-radius: 50%; animation: mp-pulse 1.5s infinite; display: inline-block; }
                @keyframes mp-pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
                .mp-hero h1 { font-size: 36px; font-weight: 800; color: #fff; margin: 0 0 8px; }
                .mp-hero-sub { color: #86efac; font-size: 15px; margin: 0 0 28px; }
                .mp-stats-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-top: 28px; }
                .mp-stat-card {
                    background: rgba(255,255,255,0.95);
                    border-radius: 16px;
                    padding: 18px 20px;
                    display: flex; align-items: center; gap: 14px;
                    box-shadow: 0 4px 24px rgba(0,0,0,0.08);
                    transition: transform 0.2s;
                }
                .mp-stat-card:hover { transform: translateY(-2px); }
                .mp-stat-icon {
                    width: 48px; height: 48px; border-radius: 12px;
                    display: flex; align-items: center; justify-content: center;
                    font-size: 22px; flex-shrink: 0;
                }
                .mp-stat-value { font-size: 22px; font-weight: 800; color: #111827; line-height: 1; }
                .mp-stat-label { font-size: 12px; font-weight: 600; color: #6b7280; margin-top: 4px; text-transform: uppercase; letter-spacing: 0.4px; }
                .mp-stat-sub { font-size: 11px; color: #9ca3af; margin-top: 2px; }

                .mp-body { max-width: 1280px; margin: -36px auto 0; padding: 0 24px; position: relative; z-index: 2; }

                .mp-toolbar {
                    background: #fff;
                    border-radius: 20px;
                    padding: 20px 24px;
                    box-shadow: 0 4px 32px rgba(0,0,0,0.08);
                    border: 1px solid #e5e7eb;
                    margin-bottom: 20px;
                }
                .mp-search-row { display: flex; gap: 12px; align-items: center; margin-bottom: 16px; flex-wrap: wrap; }
                .mp-search-wrap { position: relative; flex: 1; min-width: 260px; }
                .mp-search-wrap svg { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: #9ca3af; }
                .mp-search-input {
                    width: 100%; padding: 12px 16px 12px 44px;
                    border: 1.5px solid #e5e7eb; border-radius: 12px;
                    font-size: 14px; color: #111827; outline: none;
                    transition: border-color 0.2s, box-shadow 0.2s;
                    background: #f9fafb;
                }
                .mp-search-input:focus { border-color: #16a34a; box-shadow: 0 0 0 3px rgba(22,163,74,0.12); background: #fff; }
                .mp-view-toggle { display: flex; gap: 4px; background: #f3f4f6; border-radius: 10px; padding: 4px; flex-shrink: 0; }
                .mp-view-btn {
                    padding: 8px 14px; border-radius: 8px; border: none; cursor: pointer;
                    font-size: 13px; font-weight: 600; transition: all 0.2s;
                    background: transparent; color: #6b7280;
                }
                .mp-view-btn.active { background: #fff; color: #16a34a; box-shadow: 0 1px 6px rgba(0,0,0,0.1); }
                .mp-refresh-btn {
                    display: flex; align-items: center; gap: 6px;
                    padding: 10px 18px; border-radius: 12px;
                    background: linear-gradient(135deg, #16a34a, #15803d);
                    color: #fff; border: none; cursor: pointer;
                    font-size: 13px; font-weight: 600;
                    transition: all 0.2s; flex-shrink: 0;
                    box-shadow: 0 2px 8px rgba(22,163,74,0.3);
                }
                .mp-refresh-btn:hover { transform: translateY(-1px); box-shadow: 0 4px 16px rgba(22,163,74,0.4); }
                .mp-refresh-btn:active { transform: translateY(0); }

                .mp-filters { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
                .mp-filter-wrap label { display: block; font-size: 11px; font-weight: 700; color: #6b7280; margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.5px; }
                .mp-select {
                    width: 100%; padding: 10px 14px;
                    border: 1.5px solid #e5e7eb; border-radius: 10px;
                    font-size: 13px; color: #374151; outline: none;
                    background: #f9fafb; cursor: pointer;
                    transition: border-color 0.2s;
                    appearance: none;
                    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2.5'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
                    background-repeat: no-repeat;
                    background-position: right 12px center;
                    padding-right: 36px;
                }
                .mp-select:focus { border-color: #16a34a; box-shadow: 0 0 0 3px rgba(22,163,74,0.12); background-color: #fff; }

                .mp-results-bar {
                    display: flex; align-items: center; justify-content: space-between;
                    padding: 12px 0; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;
                }
                .mp-results-count { font-size: 13px; color: #6b7280; font-weight: 500; }
                .mp-results-count strong { color: #111827; }

                /* Table */
                .mp-table-wrap {
                    background: #fff; border-radius: 20px;
                    box-shadow: 0 4px 32px rgba(0,0,0,0.08);
                    border: 1px solid #e5e7eb;
                    overflow: hidden;
                }
                .mp-table { width: 100%; border-collapse: collapse; }
                .mp-table thead { background: linear-gradient(135deg, #f0fdf4, #ecfdf5); }
                .mp-table th {
                    padding: 14px 20px; font-size: 11px; font-weight: 700;
                    color: #374151; text-transform: uppercase; letter-spacing: 0.6px;
                    border-bottom: 2px solid #e5e7eb; white-space: nowrap;
                }
                .mp-table th.sortable { cursor: pointer; user-select: none; }
                .mp-table th.sortable:hover { color: #16a34a; }
                .mp-sort-icon { margin-left: 4px; opacity: 0.7; }
                .mp-table td { padding: 14px 20px; border-bottom: 1px solid #f3f4f6; vertical-align: middle; }
                .mp-table tbody tr:last-child td { border-bottom: none; }
                .mp-table tbody tr { transition: background 0.15s; }
                .mp-table tbody tr:hover { background: #f0fdf4; }

                .mp-state { font-weight: 700; color: #111827; font-size: 14px; }
                .mp-district { font-size: 12px; color: #6b7280; margin-top: 2px; }
                .mp-market { color: #374151; font-weight: 600; font-size: 13px; }
                .mp-badge {
                    display: inline-flex; align-items: center;
                    padding: 4px 10px; border-radius: 20px;
                    font-size: 12px; font-weight: 700;
                }
                .mp-variety { font-size: 11px; color: #9ca3af; margin-top: 4px; }
                .mp-date-chip {
                    display: inline-flex; align-items: center; gap: 4px;
                    background: #f3f4f6; border-radius: 8px;
                    padding: 4px 10px; font-size: 12px; color: #4b5563; font-weight: 500;
                }
                .mp-price-min { color: #dc2626; font-weight: 600; font-size: 13px; }
                .mp-price-max { color: #2563eb; font-weight: 600; font-size: 13px; }
                .mp-price-modal {
                    font-weight: 800; font-size: 15px; color: #15803d;
                    display: flex; align-items: center; gap: 4px; justify-content: flex-end;
                }
                .mp-range-wrap { min-width: 120px; }
                .mp-range-bar {
                    height: 6px; background: #e5e7eb; border-radius: 3px;
                    position: relative; margin-bottom: 4px;
                }
                .mp-range-fill { height: 100%; border-radius: 3px; transition: width 0.3s; }
                .mp-range-dot {
                    width: 12px; height: 12px; border-radius: 50%; border: 2px solid;
                    background: #fff; position: absolute; top: -3px;
                    transform: translateX(-50%);
                }
                .mp-range-labels {
                    display: flex; justify-content: space-between;
                    font-size: 10px; color: #9ca3af; font-weight: 500;
                }
                .mp-range-labels span:nth-child(2) { font-weight: 700; }

                /* Cards */
                .mp-cards-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
                .mp-card {
                    background: #fff; border-radius: 20px; overflow: hidden;
                    box-shadow: 0 4px 24px rgba(0,0,0,0.07); border: 1px solid #e5e7eb;
                    transition: all 0.25s; cursor: default;
                }
                .mp-card:hover { transform: translateY(-4px); box-shadow: 0 12px 40px rgba(0,0,0,0.12); border-color: #bbf7d0; }
                .mp-card-top { padding: 18px 20px 14px; border-bottom: 1px solid #f3f4f6; }
                .mp-card-commodity-row { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 10px; }
                .mp-card-commodity { font-size: 18px; font-weight: 800; color: #111827; }
                .mp-card-variety { font-size: 12px; color: #9ca3af; margin-top: 2px; }
                .mp-card-location { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #6b7280; }
                .mp-card-body { padding: 16px 20px; }
                .mp-card-price-row {
                    display: flex; align-items: center; justify-content: space-between;
                    margin-bottom: 14px;
                }
                .mp-card-modal-big { font-size: 28px; font-weight: 900; color: #15803d; line-height: 1; }
                .mp-card-modal-unit { font-size: 12px; color: #6b7280; font-weight: 500; margin-top: 2px; }
                .mp-card-minmax { text-align: right; }
                .mp-card-minmax-row { font-size: 12px; color: #6b7280; display: flex; gap: 8px; justify-content: flex-end; }
                .mp-card-minmax-row span { font-weight: 700; }
                .mp-card-footer {
                    padding: 10px 20px;
                    background: #f9fafb;
                    border-top: 1px solid #f3f4f6;
                    display: flex; align-items: center; justify-content: space-between;
                    font-size: 11px; color: #9ca3af;
                }

                /* Loading */
                .mp-loader { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 80px 20px; background: #fff; border-radius: 20px; box-shadow: 0 4px 32px rgba(0,0,0,0.08); }
                .mp-spinner {
                    width: 56px; height: 56px; border-radius: 50%;
                    border: 4px solid #dcfce7; border-top-color: #16a34a;
                    animation: mp-spin 0.8s linear infinite;
                    margin-bottom: 20px;
                }
                @keyframes mp-spin { to { transform: rotate(360deg); } }
                .mp-loader-text { color: #6b7280; font-weight: 600; font-size: 15px; }
                .mp-loader-sub { color: #9ca3af; font-size: 13px; margin-top: 4px; }

                /* Empty */
                .mp-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 60px 20px; background: #fff; border-radius: 20px; }
                .mp-empty-icon { font-size: 52px; margin-bottom: 16px; }
                .mp-empty-title { font-size: 18px; font-weight: 700; color: #374151; margin-bottom: 8px; }
                .mp-empty-sub { font-size: 14px; color: #9ca3af; }

                /* Error */
                .mp-error {
                    display: flex; align-items: center; gap: 12px;
                    background: #fff1f2; border: 1px solid #fecdd3;
                    border-radius: 12px; padding: 14px 18px;
                    margin-bottom: 16px; color: #be123c; font-weight: 600;
                }

                .mp-footer { text-align: center; margin-top: 28px; font-size: 12px; color: #9ca3af; }

                @media (max-width: 768px) {
                    .mp-hero { padding: 28px 20px 60px; }
                    .mp-hero h1 { font-size: 26px; }
                    .mp-body { padding: 0 16px; }
                    .mp-stats-row { grid-template-columns: 1fr 1fr; }
                    .mp-table th:nth-child(6), .mp-table td:nth-child(6) { display: none; }
                }
            `}</style>

            <div className="mp-root">
                {/* Hero Header */}
                <div className="mp-hero">
                    <div className="mp-hero-inner">
                        <div className="mp-hero-badge">
                            <span></span> LIVE DATA
                        </div>
                        <h1>🌾 Market Prices</h1>
                        <p className="mp-hero-sub">Real-time commodity prices from Agmarknet · India's official agricultural market data</p>
                        <p style={{ color: '#4ade80', fontSize: 13, marginBottom: 0 }}>📅 {todayFormatted}</p>

                        {/* Stats */}
                        {!loading && data.length > 0 && (
                            <div className="mp-stats-row">
                                <StatCard icon="🏪" label="Markets Tracked" value={Array.from(new Set(data.map(i => i.market))).length.toLocaleString()} color="#16a34a" />
                                <StatCard icon="🌽" label="Commodities" value={uniqueCommodities.length} color="#f59e0b" />
                                <StatCard icon="🗺️" label="States" value={uniqueStates.length} color="#6366f1" />
                                <StatCard icon="💹" label="Avg Modal Price" value={`₹${avgModal.toFixed(2)}`} sub="per kg" color="#0ea5e9" />
                            </div>
                        )}
                    </div>
                </div>

                <div className="mp-body">
                    {/* Toolbar */}
                    <div className="mp-toolbar">
                        <div className="mp-search-row">
                            <div className="mp-search-wrap">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
                                </svg>
                                <input
                                    type="text"
                                    className="mp-search-input"
                                    placeholder="Search commodity, market, district or state..."
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <div className="mp-view-toggle">
                                <button className={`mp-view-btn ${viewMode === 'table' ? 'active' : ''}`} onClick={() => setViewMode('table')}>
                                    ⊞ Table
                                </button>
                                <button className={`mp-view-btn ${viewMode === 'cards' ? 'active' : ''}`} onClick={() => setViewMode('cards')}>
                                    ⊟ Cards
                                </button>
                            </div>
                            <button className="mp-refresh-btn" onClick={fetchData} disabled={loading}>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                                    style={{ animation: loading ? 'mp-spin 0.8s linear infinite' : 'none' }}>
                                    <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" />
                                    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                                </svg>
                                {loading ? 'Loading...' : 'Refresh'}
                            </button>
                        </div>
                        <div className="mp-filters">
                            <div className="mp-filter-wrap">
                                <label>State</label>
                                <select className="mp-select" value={filterState} onChange={e => setFilterState(e.target.value)}>
                                    <option value="">All States</option>
                                    {uniqueStates.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                            <div className="mp-filter-wrap">
                                <label>District</label>
                                <select className="mp-select" value={filterDistrict} onChange={e => setFilterDistrict(e.target.value)}>
                                    <option value="">All Districts</option>
                                    {uniqueDistricts.map(d => <option key={d} value={d}>{d}</option>)}
                                </select>
                            </div>
                            <div className="mp-filter-wrap">
                                <label>Commodity</label>
                                <select className="mp-select" value={filterCommodity} onChange={e => setFilterCommodity(e.target.value)}>
                                    <option value="">All Commodities</option>
                                    {uniqueCommodities.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="mp-error">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                            </svg>
                            {error}
                        </div>
                    )}

                    {/* Loading */}
                    {loading ? (
                        <div className="mp-loader">
                            <div className="mp-spinner" />
                            <div className="mp-loader-text">Fetching latest prices...</div>
                            <div className="mp-loader-sub">Connecting to Agmarknet data feed</div>
                        </div>
                    ) : (
                        <>
                            {/* Results bar */}
                            {filteredData.length > 0 && (
                                <div className="mp-results-bar">
                                    <span className="mp-results-count">
                                        Showing <strong>{filteredData.length.toLocaleString()}</strong> of <strong>{data.length.toLocaleString()}</strong> records
                                    </span>
                                    {(filterState || filterDistrict || filterCommodity || searchTerm) && (
                                        <button
                                            onClick={() => { setSearchTerm(''); setFilterState(''); setFilterDistrict(''); setFilterCommodity(''); }}
                                            style={{ fontSize: 12, color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
                                        >
                                            ✕ Clear filters
                                        </button>
                                    )}
                                </div>
                            )}

                            {/* Table View */}
                            {viewMode === 'table' && (
                                <div className="mp-table-wrap">
                                    {filteredData.length === 0 ? (
                                        <div className="mp-empty">
                                            <div className="mp-empty-icon">🔍</div>
                                            <div className="mp-empty-title">No results found</div>
                                            <div className="mp-empty-sub">Try adjusting your filters or search term</div>
                                        </div>
                                    ) : (
                                        <div style={{ overflowX: 'auto' }}>
                                            <table className="mp-table">
                                                <thead>
                                                    <tr>
                                                        <th className="sortable" onClick={() => handleSort('state')}>
                                                            State / District <SortIcon field="state" />
                                                        </th>
                                                        <th>Market</th>
                                                        <th className="sortable" onClick={() => handleSort('commodity')}>
                                                            Commodity <SortIcon field="commodity" />
                                                        </th>
                                                        <th>Date</th>
                                                        <th style={{ textAlign: 'right' }}>Min (₹/kg)</th>
                                                        <th style={{ textAlign: 'right' }}>Max (₹/kg)</th>
                                                        <th className="sortable" style={{ textAlign: 'right' }} onClick={() => handleSort('modal_price')}>
                                                            Modal (₹/kg) <SortIcon field="modal_price" />
                                                        </th>
                                                        <th>Price Range</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {filteredData.map((item, index) => {
                                                        const colors = commodityColor(item.commodity);
                                                        return (
                                                            <tr key={index}>
                                                                <td>
                                                                    <div className="mp-state">{item.state}</div>
                                                                    <div className="mp-district">{item.district}</div>
                                                                </td>
                                                                <td>
                                                                    <div className="mp-market">{item.market}</div>
                                                                </td>
                                                                <td>
                                                                    <span className="mp-badge" style={{ background: colors.bg, color: colors.text }}>
                                                                        {item.commodity}
                                                                    </span>
                                                                    {item.variety && <div className="mp-variety">{item.variety}</div>}
                                                                </td>
                                                                <td>
                                                                    <span className="mp-date-chip">📅 {todayFormatted}</span>
                                                                </td>
                                                                <td style={{ textAlign: 'right' }}>
                                                                    <span className="mp-price-min">₹{toRupees(item.min_price)}</span>
                                                                </td>
                                                                <td style={{ textAlign: 'right' }}>
                                                                    <span className="mp-price-max">₹{toRupees(item.max_price)}</span>
                                                                </td>
                                                                <td style={{ textAlign: 'right' }}>
                                                                    <span className="mp-price-modal">₹{toRupees(item.modal_price)}</span>
                                                                </td>
                                                                <td>
                                                                    <PriceRangeBar
                                                                        min={Number(item.min_price)}
                                                                        max={Number(item.max_price)}
                                                                        modal={Number(item.modal_price)}
                                                                    />
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Card View */}
                            {viewMode === 'cards' && (
                                filteredData.length === 0 ? (
                                    <div className="mp-empty">
                                        <div className="mp-empty-icon">🔍</div>
                                        <div className="mp-empty-title">No results found</div>
                                        <div className="mp-empty-sub">Try adjusting your filters or search term</div>
                                    </div>
                                ) : (
                                    <div className="mp-cards-grid">
                                        {filteredData.map((item, index) => {
                                            const colors = commodityColor(item.commodity);
                                            return (
                                                <div key={index} className="mp-card">
                                                    <div className="mp-card-top">
                                                        <div className="mp-card-commodity-row">
                                                            <div>
                                                                <div className="mp-card-commodity">{item.commodity}</div>
                                                                {item.variety && <div className="mp-card-variety">{item.variety}</div>}
                                                            </div>
                                                            <span className="mp-badge" style={{ background: colors.bg, color: colors.text }}>
                                                                {item.state}
                                                            </span>
                                                        </div>
                                                        <div className="mp-card-location">
                                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                                                            {item.market}, {item.district}
                                                        </div>
                                                    </div>
                                                    <div className="mp-card-body">
                                                        <div className="mp-card-price-row">
                                                            <div>
                                                                <div className="mp-card-modal-big">₹{toRupees(item.modal_price)}</div>
                                                                <div className="mp-card-modal-unit">modal price / kg</div>
                                                            </div>
                                                            <div className="mp-card-minmax">
                                                                <div className="mp-card-minmax-row">
                                                                    <span style={{ color: '#dc2626' }}>Min</span>
                                                                    <span>₹{toRupees(item.min_price)}</span>
                                                                </div>
                                                                <div className="mp-card-minmax-row" style={{ marginTop: 4 }}>
                                                                    <span style={{ color: '#2563eb' }}>Max</span>
                                                                    <span>₹{toRupees(item.max_price)}</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <PriceRangeBar
                                                            min={Number(item.min_price)}
                                                            max={Number(item.max_price)}
                                                            modal={Number(item.modal_price)}
                                                        />
                                                    </div>
                                                    <div className="mp-card-footer">
                                                        <span>📅 {todayFormatted}</span>
                                                        <span>Agmarknet</span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )
                            )}
                        </>
                    )}

                    <div className="mp-footer">
                        Data provided by Open Government Data (OGD) Platform India · Agmarknet
                    </div>
                </div>
            </div>
        </>
    );
};

export default MarketPrices;
