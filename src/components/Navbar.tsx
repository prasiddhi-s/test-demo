import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../auth'
import { useSocketCtx } from '../socket'
import LanguageToggle from './LanguageToggle'
import Logo from '../assets/logo.svg?url'

interface NavItem {
    to: string
    label: string
    icon: React.ReactNode
}

const IconListings = () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
    </svg>
)
const IconUpload = () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
    </svg>
)
const IconMyListings = () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    </svg>
)
const IconQuality = () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h16a2 2 0 012 2v10a2 2 0 01-2 2h-2" />
    </svg>
)
const IconMarket = () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
    </svg>
)
const IconDashboard = () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 5a1 1 0 011-1h4a1 1 0 011 1v5a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm10 0a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zm0 8a1 1 0 011-1h4a1 1 0 011 1v6a1 1 0 01-1 1h-4a1 1 0 01-1-1v-6zm-10 4a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1v-2z" />
    </svg>
)
const IconChat = () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
    </svg>
)

const roleBadge: Record<string, { label: string; color: string }> = {
    farmer: { label: 'Farmer', color: 'bg-emerald-100 text-emerald-700' },
    buyer: { label: 'Buyer', color: 'bg-blue-100 text-blue-700' },
    admin: { label: 'Admin', color: 'bg-purple-100 text-purple-700' },
}

const Navbar: React.FC = () => {
    const { t } = useTranslation()
    const { role, logout } = useAuth()
    const nav = useNavigate()
    const { lastMsg, unreadCount, resetUnread } = useSocketCtx()
    const loc = useLocation()
    const [scrolled, setScrolled] = useState(false)
    const [mobileOpen, setMobileOpen] = useState(false)

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8)
        window.addEventListener('scroll', onScroll)
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    useEffect(() => { setMobileOpen(false) }, [loc.pathname])

    const isActive = (path: string) =>
        loc.pathname === path || (path !== '/' && loc.pathname.startsWith(path))

    const navLinkCls = (path: string) => {
        const active = isActive(path)
        return [
            'flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-200',
            active
                ? 'bg-green-600 text-white shadow-sm shadow-green-300'
                : 'text-gray-600 hover:text-green-700 hover:bg-green-50',
        ].join(' ')
    }

    const mobileNavLinkCls = (path: string) => {
        const active = isActive(path)
        return [
            'flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-200 border',
            active
                ? 'bg-green-600 text-white border-green-500 shadow-sm'
                : 'text-gray-600 border-transparent hover:bg-green-50 hover:text-green-700 hover:border-green-100',
        ].join(' ')
    }

    // Build nav items based on role
    const navItems: NavItem[] = []
    if (role) {
        if (role !== 'admin') navItems.push({ to: '/listings', label: t('app.listings'), icon: <IconListings /> })
        if (role === 'farmer') {
            navItems.push({ to: '/upload', label: t('app.upload'), icon: <IconUpload /> })
            navItems.push({ to: '/my-listings', label: t('app.myListings'), icon: <IconMyListings /> })
        }
        if (role !== 'admin') {
            navItems.push({ to: '/quality', label: t('app.quality'), icon: <IconQuality /> })
            navItems.push({ to: '/market-prices', label: t('app.marketPrices') || 'Market Prices', icon: <IconMarket /> })
        }
        if (role === 'admin') {
            navItems.push({ to: '/admin/dashboard', label: t('app.dashboard'), icon: <IconDashboard /> })
            navItems.push({ to: '/admin/crop-prices', label: t('app.marketPrices') || 'Crop Prices', icon: <IconMarket /> })
        }
    }

    const badge = role ? roleBadge[role] : null

    return (
        <>
            <style>{`
                .nb-root {
                    position: fixed; top: 0; left: 0; right: 0; z-index: 50;
                    transition: background 0.3s, box-shadow 0.3s, border-color 0.3s;
                    border-bottom: 1px solid transparent;
                }
                .nb-root.nb-scrolled {
                    background: rgba(255,255,255,0.96);
                    backdrop-filter: blur(20px);
                    border-color: rgba(0,0,0,0.07);
                    box-shadow: 0 2px 20px rgba(0,0,0,0.06);
                }
                .nb-root.nb-top {
                    background: rgba(255,255,255,0.80);
                    backdrop-filter: blur(12px);
                }
                .nb-inner {
                    max-width: 1280px; margin: 0 auto;
                    padding: 0 24px;
                    height: 64px; display: flex; align-items: center; justify-content: space-between;
                }
                .nb-logo { display: flex; align-items: center; gap: 10px; text-decoration: none; }
                .nb-logo-img { height: 36px; width: 36px; transition: transform 0.3s; }
                .nb-logo:hover .nb-logo-img { transform: scale(1.1) rotate(3deg); }
                .nb-logo-text {
                    font-size: 19px; font-weight: 800; letter-spacing: -0.5px;
                    background: linear-gradient(135deg, #15803d, #059669);
                    -webkit-background-clip: text; background-clip: text; color: transparent;
                }
                .nb-nav { display: flex; align-items: center; gap: 4px; }
                .nb-right { display: flex; align-items: center; gap: 10px; }
                .nb-chat-btn {
                    position: relative; padding: 8px; border-radius: 12px;
                    color: #6b7280; transition: all 0.2s; text-decoration: none;
                    display: flex; align-items: center;
                }
                .nb-chat-btn:hover { background: #f0fdf4; color: #16a34a; }
                .nb-chat-btn.has-unread { background: #fef3c7; color: #d97706; }
                .nb-unread-badge {
                    position: absolute; top: 2px; right: 2px;
                    min-width: 18px; height: 18px; border-radius: 9px;
                    background: #ef4444; color: #fff; font-size: 10px; font-weight: 700;
                    display: flex; align-items: center; justify-content: center;
                    border: 2px solid #fff; animation: nb-bounce 1s infinite;
                }
                @keyframes nb-bounce { 0%,100%{transform:scale(1)} 50%{transform:scale(1.15)} }
                .nb-profile-btn {
                    width: 38px; height: 38px; border-radius: 50%;
                    display: flex; align-items: center; justify-content: center;
                    background: #f0fdf4; color: #15803d;
                    border: 2px solid #bbf7d0; transition: all 0.2s; text-decoration: none;
                    font-size: 16px; cursor: pointer;
                }
                .nb-profile-btn:hover, .nb-profile-btn.active { border-color: #16a34a; background: #dcfce7; box-shadow: 0 0 0 3px rgba(22,163,74,0.12); }
                .nb-role-badge {
                    font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 6px;
                    letter-spacing: 0.3px;
                }
                .nb-logout {
                    padding: 7px 14px; border-radius: 20px; font-size: 13px; font-weight: 600;
                    color: #dc2626; background: #fff1f2; border: 1px solid #fecdd3;
                    cursor: pointer; transition: all 0.2s;
                }
                .nb-logout:hover { background: #fee2e2; border-color: #fca5a5; }
                .nb-login-btn {
                    padding: 8px 18px; border-radius: 20px; font-size: 13px; font-weight: 600;
                    color: #374151; background: rgba(255,255,255,0.7); border: 1px solid #e5e7eb;
                    text-decoration: none; transition: all 0.2s;
                }
                .nb-login-btn:hover { background: #fff; color: #16a34a; border-color: #bbf7d0; }
                .nb-register-btn {
                    padding: 8px 20px; border-radius: 20px; font-size: 13px; font-weight: 700;
                    color: #fff;
                    background: linear-gradient(135deg, #16a34a, #059669);
                    border: none; text-decoration: none; transition: all 0.2s;
                    box-shadow: 0 2px 8px rgba(22,163,74,0.3);
                }
                .nb-register-btn:hover { transform: translateY(-1px); box-shadow: 0 4px 16px rgba(22,163,74,0.4); }
                .nb-hamburger { display: none; padding: 8px; border-radius: 10px; border: none; background: transparent; cursor: pointer; color: #374151; }
                @media (max-width: 768px) {
                    .nb-nav { display: none; }
                    .nb-desktop-actions { display: none; }
                    .nb-hamburger { display: flex; align-items: center; justify-content: center; }
                }
                /* Mobile drawer */
                .nb-drawer {
                    position: fixed; top: 64px; left: 0; right: 0; bottom: 0; z-index: 49;
                    background: rgba(0,0,0,0.3); backdrop-filter: blur(4px);
                    opacity: 0; pointer-events: none; transition: opacity 0.25s;
                }
                .nb-drawer.open { opacity: 1; pointer-events: all; }
                .nb-drawer-panel {
                    position: absolute; top: 0; left: 0; right: 0;
                    background: rgba(255,255,255,0.98);
                    backdrop-filter: blur(24px);
                    padding: 20px 20px 32px;
                    box-shadow: 0 16px 48px rgba(0,0,0,0.12);
                    border-bottom-left-radius: 24px; border-bottom-right-radius: 24px;
                    transform: translateY(-12px); opacity: 0;
                    transition: transform 0.3s cubic-bezier(0.34,1.56,0.64,1), opacity 0.25s;
                }
                .nb-drawer.open .nb-drawer-panel { transform: translateY(0); opacity: 1; }
                .nb-drawer-nav { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
                .nb-drawer-footer { display: flex; flex-direction: column; gap: 8px; padding-top: 16px; border-top: 1px solid #f3f4f6; }
                .nb-divider { height: 1px; background: #f3f4f6; margin: 8px 0; }
                .nb-user-row {
                    display: flex; align-items: center; gap-12px; gap: 12px;
                    padding: 12px 16px; background: #f9fafb; border-radius: 16px; margin-bottom: 12px;
                }
                .nb-user-avatar {
                    width: 40px; height: 40px; border-radius: 50%;
                    background: linear-gradient(135deg, #dcfce7, #d1fae5);
                    display: flex; align-items: center; justify-content: center;
                    font-size: 18px; flex-shrink: 0;
                    border: 2px solid #bbf7d0;
                }
                .nb-user-name { font-size: 14px; font-weight: 700; color: #111827; }
                .nb-user-role { font-size: 12px; color: #6b7280; margin-top: 1px; }
            `}</style>

            <nav className={`nb-root ${scrolled || mobileOpen ? 'nb-scrolled' : 'nb-top'}`}>
                <div className="nb-inner">
                    {/* Logo */}
                    <Link to="/" className="nb-logo">
                        <img src={Logo} alt="Agri-Connect" className="nb-logo-img" />
                        <span className="nb-logo-text">{t('app.title')}</span>
                    </Link>

                    {/* Desktop Nav Links */}
                    <div className="nb-nav">
                        {!role && (
                            <>
                                <a href="/#about" className={navLinkCls('/#about')}>{t('nav.about')}</a>
                            </>
                        )}
                        {navItems.map(item => (
                            <Link key={item.to} to={item.to} className={navLinkCls(item.to)}>
                                {item.icon}
                                <span>{item.label}</span>
                            </Link>
                        ))}
                    </div>

                    {/* Right-side actions */}
                    <div className="nb-right">
                        {/* Chat */}
                        {role && (
                            <Link
                                to={lastMsg ? `/chat?peer=${lastMsg.peer ?? lastMsg.from}` : '/chat'}
                                onClick={() => setTimeout(() => resetUnread(), 0)}
                                className={`nb-chat-btn ${unreadCount > 0 ? 'has-unread' : ''}`}
                                title="Messages"
                            >
                                <IconChat />
                                {unreadCount > 0 && (
                                    <span className="nb-unread-badge">{unreadCount}</span>
                                )}
                            </Link>
                        )}

                        {/* Language toggle (desktop) */}
                        <div className="hidden sm:block">
                            <LanguageToggle />
                        </div>

                        {/* Desktop authenticated actions */}
                        <div className="nb-desktop-actions hidden md:flex items-center gap-2">
                            {role ? (
                                <>
                                    {badge && (
                                        <span className={`nb-role-badge ${badge.color}`}>{badge.label}</span>
                                    )}
                                    <Link
                                        to="/profile"
                                        className={`nb-profile-btn ${isActive('/profile') ? 'active' : ''}`}
                                        title="Profile"
                                    >
                                        👤
                                    </Link>
                                    <button
                                        onClick={() => { logout(); nav('/start') }}
                                        className="nb-logout"
                                    >
                                        {t('app.logout')}
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link to="/login" className="nb-login-btn">{t('app.login')}</Link>
                                    <Link to="/register" className="nb-register-btn">{t('app.createAccount')}</Link>
                                </>
                            )}
                        </div>

                        {/* Hamburger */}
                        <button
                            className="nb-hamburger"
                            onClick={() => setMobileOpen(o => !o)}
                            aria-label="Toggle menu"
                        >
                            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                                {mobileOpen ? (
                                    <>
                                        <line x1="4" y1="4" x2="18" y2="18" />
                                        <line x1="18" y1="4" x2="4" y2="18" />
                                    </>
                                ) : (
                                    <>
                                        <line x1="3" y1="6" x2="19" y2="6" />
                                        <line x1="3" y1="11" x2="19" y2="11" />
                                        <line x1="3" y1="16" x2="19" y2="16" />
                                    </>
                                )}
                            </svg>
                        </button>
                    </div>
                </div>
            </nav>

            {/* Mobile Drawer */}
            <div className={`nb-drawer ${mobileOpen ? 'open' : ''}`} onClick={() => setMobileOpen(false)}>
                <div className="nb-drawer-panel" onClick={e => e.stopPropagation()}>
                    {/* User info strip */}
                    {role && badge && (
                        <div className="nb-user-row">
                            <div className="nb-user-avatar">👤</div>
                            <div>
                                <div className="nb-user-name">{badge.label}</div>
                                <div className="nb-user-role">Agri-Connect account</div>
                            </div>
                            <span className={`nb-role-badge ml-auto ${badge.color}`}>{badge.label}</span>
                        </div>
                    )}

                    {/* Nav links */}
                    <div className="nb-drawer-nav">
                        {!role && (
                            <>
                                <Link to="/" className={mobileNavLinkCls('/')}><IconListings />{t('nav.home')}</Link>
                                <a href="/#about" className={mobileNavLinkCls('/#about')}>ℹ️ {t('nav.about')}</a>
                            </>
                        )}
                        {navItems.map(item => (
                            <Link key={item.to} to={item.to} className={mobileNavLinkCls(item.to)}>
                                {item.icon}
                                <span>{item.label}</span>
                            </Link>
                        ))}
                        {role && (
                            <Link to="/profile" className={mobileNavLinkCls('/profile')}>
                                👤 <span>{t('app.profile')}</span>
                            </Link>
                        )}
                    </div>

                    <div className="nb-divider" />

                    <div className="nb-drawer-footer">
                        <div className="flex justify-center pb-2">
                            <LanguageToggle />
                        </div>
                        {role ? (
                            <button
                                onClick={() => { logout(); nav('/start') }}
                                className="w-full py-3 rounded-2xl text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 border border-red-100 transition-colors"
                            >
                                🚪 {t('app.logout')}
                            </button>
                        ) : (
                            <div className="flex flex-col gap-2">
                                <Link to="/login" className="block text-center py-3 rounded-2xl text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors">
                                    {t('app.login')}
                                </Link>
                                <Link to="/register" className="block text-center py-3 rounded-2xl text-sm font-bold text-white" style={{ background: 'linear-gradient(135deg,#16a34a,#059669)' }}>
                                    {t('app.createAccount')}
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Height spacer */}
            <div className="h-16" />
        </>
    )
}

export default Navbar
