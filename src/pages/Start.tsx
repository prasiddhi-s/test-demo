import React, { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

/* ─── Minimal inline animation helper ─── */
const useInView = (threshold = 0.15) => {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.style.opacity = '1'
          el.style.transform = 'translateY(0)'
          obs.disconnect()
        }
      },
      { threshold }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [threshold])
  return ref
}

const AnimSection: React.FC<{ children: React.ReactNode; delay?: number; className?: string; style?: React.CSSProperties }> = ({
  children, delay = 0, className = '', style
}) => {
  const ref = useInView()
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: 0,
        transform: 'translateY(32px)',
        transition: `opacity 0.7s ease ${delay}ms, transform 0.7s ease ${delay}ms`,
        ...style,
      }}
    >
      {children}
    </div>
  )
}

const Start: React.FC = () => {
  const nav = useNavigate()
  const { t } = useTranslation()

  const features = [
    {
      icon: '🌾', bg: '#dcfce7', color: '#15803d',
      title: t('landing.featFarmersTitle'),
      desc: t('landing.featFarmersDesc'),
    },
    {
      icon: '🛒', bg: '#dbeafe', color: '#1d4ed8',
      title: t('landing.featBuyersTitle'),
      desc: t('landing.featBuyersDesc'),
    },
    {
      icon: '🤖', bg: '#ede9fe', color: '#7c3aed',
      title: t('landing.featAITitle'),
      desc: t('landing.featAIDesc'),
    },
    {
      icon: '💬', bg: '#fef9c3', color: '#a16207',
      title: t('landing.featRealtimeTitle'),
      desc: t('landing.featRealtimeDesc'),
    },
    {
      icon: '📊', bg: '#fce7f3', color: '#be185d',
      title: t('landing.featAdminsTitle'),
      desc: t('landing.featAdminsDesc'),
    },
    {
      icon: '🌍', bg: '#cffafe', color: '#0e7490',
      title: t('landing.featLangTitle'),
      desc: t('landing.featLangDesc'),
    },
  ]

  const steps = [
    { num: '01', icon: '📸', title: 'Photograph Your Produce', desc: 'Snap a clear photo of your crops or marketplace produce' },
    { num: '02', icon: '🤖', title: 'AI Quality Analysis', desc: 'Our Vision AI instantly grades freshness: Fresh, Good, or Rotten' },
    { num: '03', icon: '💹', title: 'Get Fair Market Price', desc: 'Receive real-time Agmarknet pricing to ensure you earn the right amount' },
    { num: '04', icon: '🤝', title: 'Connect & Transact', desc: 'List produce and connect directly with verified buyers across India' },
  ]

  return (
    <>
      <style>{`
        .st-root { font-family: 'Inter', 'Segoe UI', sans-serif; color: #111827; background: #fff; }
        .st-hero {
          min-height: 92vh; display: flex; align-items: center;
          background: linear-gradient(135deg, #052e16 0%, #14532d 40%, #166534 100%);
          position: relative; overflow: hidden; padding: 80px 24px 60px;
        }
        .st-hero-blob1 {
          position: absolute; width: 600px; height: 600px; border-radius: 50%;
          background: radial-gradient(circle, rgba(74,222,128,0.18) 0%, transparent 70%);
          top: -200px; right: -100px; pointer-events: none;
        }
        .st-hero-blob2 {
          position: absolute; width: 400px; height: 400px; border-radius: 50%;
          background: radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%);
          bottom: -120px; left: -80px; pointer-events: none;
        }
        .st-hero-grid {
          max-width: 1200px; margin: 0 auto; position: relative; z-index: 1;
          display: grid; grid-template-columns: 1fr 1fr; gap: 64px; align-items: center;
        }
        .st-hero-badge {
          display: inline-flex; align-items: center; gap: 8px;
          background: rgba(74,222,128,0.15); border: 1px solid rgba(74,222,128,0.3);
          border-radius: 20px; padding: 6px 16px;
          font-size: 13px; font-weight: 600; color: #4ade80; margin-bottom: 20px;
          letter-spacing: 0.3px;
        }
        .st-hero-badge-dot { width: 8px; height: 8px; border-radius: 50%; background: #4ade80; animation: st-pulse 1.5s infinite; }
        @keyframes st-pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.5;transform:scale(0.85)} }
        .st-hero h1 { font-size: 54px; font-weight: 900; color: #fff; line-height: 1.08; margin: 0 0 20px; letter-spacing: -1.5px; }
        .st-hero h1 span { background: linear-gradient(135deg, #4ade80, #86efac); -webkit-background-clip: text; background-clip: text; color: transparent; }
        .st-hero-sub { font-size: 17px; color: #86efac; line-height: 1.7; margin: 0 0 40px; max-width: 480px; }
        .st-hero-cta { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
        .st-btn-primary {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 14px 28px; border-radius: 50px; font-size: 15px; font-weight: 700;
          background: linear-gradient(135deg, #4ade80, #22c55e);
          color: #052e16; border: none; cursor: pointer;
          box-shadow: 0 4px 24px rgba(74,222,128,0.4);
          transition: all 0.25s;
        }
        .st-btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 32px rgba(74,222,128,0.5); }
        .st-btn-secondary {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 14px 24px; border-radius: 50px; font-size: 15px; font-weight: 600;
          color: #fff; border: 1.5px solid rgba(255,255,255,0.3);
          background: rgba(255,255,255,0.08); cursor: pointer;
          transition: all 0.25s; backdrop-filter: blur(8px);
        }
        .st-btn-secondary:hover { background: rgba(255,255,255,0.15); border-color: rgba(255,255,255,0.5); transform: translateY(-1px); }
        .st-hero-stats { display: flex; gap: 32px; margin-top: 48px; flex-wrap: wrap; }
        .st-stat { text-align: left; }
        .st-stat-num { font-size: 28px; font-weight: 900; color: #fff; }
        .st-stat-label { font-size: 12px; color: #6ee7b7; font-weight: 500; letter-spacing: 0.5px; margin-top: 2px; }
        .st-hero-img-wrap {
          position: relative; border-radius: 24px; overflow: hidden;
          box-shadow: 0 32px 80px rgba(0,0,0,0.4);
        }
        .st-hero-img { width: 100%; height: 480px; object-fit: cover; display: block; }
        .st-hero-img-badge {
          position: absolute; bottom: 20px; left: 20px; right: 20px;
          background: rgba(5,46,22,0.85); backdrop-filter: blur(12px);
          border: 1px solid rgba(74,222,128,0.3); border-radius: 16px;
          padding: 14px 18px; display: flex; align-items: center; gap: 12px;
        }
        .st-hero-img-badge-icon { font-size: 28px; flex-shrink: 0; }
        .st-hero-img-badge-text { font-size: 13px; font-weight: 700; color: #4ade80; }
        .st-hero-img-badge-sub { font-size: 11px; color: #6ee7b7; margin-top: 2px; }

        /* Sections */
        .st-section { padding: 96px 24px; }
        .st-container { max-width: 1200px; margin: 0 auto; }
        .st-section-label { font-size: 13px; font-weight: 700; color: #16a34a; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 12px; }
        .st-section-title { font-size: 40px; font-weight: 900; color: #111827; line-height: 1.15; letter-spacing: -0.5px; margin: 0 0 16px; }
        .st-section-sub { font-size: 16px; color: #6b7280; line-height: 1.75; max-width: 560px; }

        /* Features */
        .st-features-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-top: 56px; }
        .st-feature-card {
          padding: 28px; border-radius: 20px; border: 1px solid #f3f4f6;
          background: #fff; transition: all 0.25s; cursor: default;
        }
        .st-feature-card:hover { border-color: #bbf7d0; box-shadow: 0 8px 32px rgba(22,163,74,0.1); transform: translateY(-4px); }
        .st-feature-icon { width: 52px; height: 52px; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 24px; margin-bottom: 18px; }
        .st-feature-title { font-size: 16px; font-weight: 700; color: #111827; margin-bottom: 8px; }
        .st-feature-desc { font-size: 14px; color: #6b7280; line-height: 1.65; }

        /* How it works */
        .st-how { background: linear-gradient(135deg, #f0fdf4, #ecfdf5); }
        .st-steps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; margin-top: 56px; position: relative; }
        .st-steps::before {
          content: ''; position: absolute; top: 28px; left: 80px; right: 80px; height: 2px;
          background: linear-gradient(90deg, #bbf7d0, #86efac);
          z-index: 0;
        }
        .st-step { text-align: center; position: relative; z-index: 1; }
        .st-step-circle {
          width: 56px; height: 56px; border-radius: 50%;
          background: linear-gradient(135deg, #16a34a, #15803d);
          color: #fff; font-weight: 800; font-size: 14px;
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 16px; box-shadow: 0 4px 16px rgba(22,163,74,0.3);
        }
        .st-step-icon { font-size: 22px; margin-bottom: 12px; }
        .st-step-title { font-size: 15px; font-weight: 700; color: #111827; margin-bottom: 8px; }
        .st-step-desc { font-size: 13px; color: #6b7280; line-height: 1.6; }

        /* AI showcase */
        .st-ai-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 64px; align-items: center; margin-top: 0; }
        .st-ai-img { width: 100%; border-radius: 24px; box-shadow: 0 24px 64px rgba(0,0,0,0.12); }
        .st-ai-points { display: flex; flex-direction: column; gap: 20px; margin-top: 32px; }
        .st-ai-point { display: flex; gap: 16px; align-items: flex-start; }
        .st-ai-point-icon {
          width: 40px; height: 40px; border-radius: 10px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center; font-size: 18px;
        }
        .st-ai-point-title { font-size: 15px; font-weight: 700; color: #111827; margin-bottom: 4px; }
        .st-ai-point-desc { font-size: 13px; color: #6b7280; line-height: 1.6; }

        /* Roles CTA */
        .st-roles { background: linear-gradient(135deg, #111827 0%, #1f2937 100%); position: relative; overflow: hidden; }
        .st-roles-blob { position: absolute; width: 500px; height: 500px; border-radius: 50%; background: radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%); top: -150px; right: -100px; pointer-events: none; }
        .st-roles-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-top: 48px; }
        .st-role-card {
          border-radius: 20px; padding: 28px;
          border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.04);
          backdrop-filter: blur(8px);
          transition: all 0.25s;
        }
        .st-role-card:hover { background: rgba(255,255,255,0.08); border-color: rgba(255,255,255,0.15); transform: translateY(-4px); }
        .st-role-icon { font-size: 40px; margin-bottom: 16px; }
        .st-role-title { font-size: 18px; font-weight: 700; margin-bottom: 10px; }
        .st-role-desc { font-size: 14px; line-height: 1.7; color: #9ca3af; }

        /* Final CTA */
        .st-cta { background: linear-gradient(135deg, #052e16, #14532d); text-align: center; }
        .st-cta h2 { font-size: 44px; font-weight: 900; color: #fff; margin: 0 0 16px; letter-spacing: -0.5px; }
        .st-cta p { font-size: 17px; color: #86efac; margin: 0 auto 40px; max-width: 480px; }

        @media (max-width: 900px) {
          .st-hero-grid { grid-template-columns: 1fr; }
          .st-hero h1 { font-size: 36px; }
          .st-hero-img-wrap { display: none; }
          .st-features-grid { grid-template-columns: 1fr 1fr; }
          .st-steps { grid-template-columns: 1fr 1fr; }
          .st-steps::before { display: none; }
          .st-ai-grid { grid-template-columns: 1fr; }
          .st-roles-grid { grid-template-columns: 1fr; }
          .st-section-title { font-size: 28px; }
          .st-cta h2 { font-size: 30px; }
        }
        @media (max-width: 600px) {
          .st-features-grid { grid-template-columns: 1fr; }
          .st-steps { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="st-root">
        {/* ════════ HERO ════════ */}
        <section className="st-hero">
          <div className="st-hero-blob1" />
          <div className="st-hero-blob2" />
          <div className="st-hero-grid">
            {/* Left */}
            <div>
              <div className="st-hero-badge">
                <div className="st-hero-badge-dot" />
                Trusted by Farmers Across India
              </div>
              <h1>
                {t('landing.homeTitle') || <>Smart Farming <span>Starts Here</span></>}
              </h1>
              <p className="st-hero-sub">
                {t('landing.homeDesc') ||
                  'AI-powered quality checks, real-time market prices, and direct farmer-buyer connections — all in one platform.'}
              </p>
              <div className="st-hero-cta">
                <button className="st-btn-primary" onClick={() => nav('/register')}>
                  {t('app.createAccount')} →
                </button>
                <button className="st-btn-secondary" onClick={() => nav('/login')}>
                  {t('app.login')}
                </button>
              </div>
              <div className="st-hero-stats">
                <div className="st-stat">
                  <div className="st-stat-num">10K+</div>
                  <div className="st-stat-label">Farmers Registered</div>
                </div>
                <div className="st-stat">
                  <div className="st-stat-num">₹5Cr+</div>
                  <div className="st-stat-label">Trade Volume</div>
                </div>
                <div className="st-stat">
                  <div className="st-stat-num">98%</div>
                  <div className="st-stat-label">AI Accuracy</div>
                </div>
              </div>
            </div>

            {/* Right — Hero image */}
            <div className="st-hero-img-wrap">
              <img src="/hero_farm_fresh.png" alt="Fresh produce" className="st-hero-img" />
              <div className="st-hero-img-badge">
                <div className="st-hero-img-badge-icon">✅</div>
                <div>
                  <div className="st-hero-img-badge-text">AI Quality Verified</div>
                  <div className="st-hero-img-badge-sub">Fresh · Graded · Ready to Sell</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ════════ FEATURES ════════ */}
        <section className="st-section">
          <div className="st-container">
            <AnimSection>
              <div className="st-section-label">{t('landing.whyChooseUs') || 'Why Choose Us'}</div>
              <div className="st-section-title">{t('landing.featuresTitle') || 'Everything You Need'}</div>
              <div className="st-section-sub">A complete AgriTech platform built for India's farming ecosystem.</div>
            </AnimSection>
            <div className="st-features-grid">
              {features.map((feat, i) => (
                <AnimSection key={i} delay={i * 80}>
                  <div className="st-feature-card">
                    <div className="st-feature-icon" style={{ background: feat.bg }}>
                      {feat.icon}
                    </div>
                    <div className="st-feature-title">{feat.title}</div>
                    <div className="st-feature-desc">{feat.desc}</div>
                  </div>
                </AnimSection>
              ))}
            </div>
          </div>
        </section>

        {/* ════════ HOW IT WORKS ════════ */}
        <section className="st-section st-how">
          <div className="st-container">
            <AnimSection style={{ textAlign: 'center' }}>
              <div className="st-section-label" style={{ textAlign: 'center' }}>How It Works</div>
              <div className="st-section-title" style={{ textAlign: 'center' }}>From Farm to Fair Price</div>
            </AnimSection>
            <div className="st-steps">
              {steps.map((s, i) => (
                <AnimSection key={i} delay={i * 100}>
                  <div className="st-step">
                    <div className="st-step-circle">{s.num}</div>
                    <div className="st-step-icon">{s.icon}</div>
                    <div className="st-step-title">{s.title}</div>
                    <div className="st-step-desc">{s.desc}</div>
                  </div>
                </AnimSection>
              ))}
            </div>
          </div>
        </section>

        {/* ════════ AI SHOWCASE ════════ */}
        <section className="st-section">
          <div className="st-container">
            <div className="st-ai-grid">
              <AnimSection>
                <img src="/ai_quality_scan.png" alt="AI Quality Scan" className="st-ai-img" />
              </AnimSection>
              <AnimSection delay={150}>
                <div className="st-section-label">AI Quality Assessment</div>
                <div className="st-section-title">Know Your Produce's Worth</div>
                <div className="st-section-sub">
                  Our Vision AI uses CLIP and image segmentation to grade every product in seconds — so you always get the price you deserve.
                </div>
                <div className="st-ai-points">
                  {[
                    { icon: '🔬', bg: '#dcfce7', title: 'Multi-Model Analysis', desc: 'CLIP Vision Transformer + background segmentation for maximum accuracy' },
                    { icon: '⚡', bg: '#fef9c3', title: 'Instant Results', desc: 'Grade your produce in under 3 seconds with a single photo' },
                    { icon: '💯', bg: '#dbeafe', title: 'Three-Tier Grading', desc: 'Fresh / Good / Rotten — with confidence scores and price recommendation' },
                  ].map((pt, i) => (
                    <div key={i} className="st-ai-point">
                      <div className="st-ai-point-icon" style={{ background: pt.bg }}>{pt.icon}</div>
                      <div>
                        <div className="st-ai-point-title">{pt.title}</div>
                        <div className="st-ai-point-desc">{pt.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </AnimSection>
            </div>
          </div>
        </section>

        {/* ════════ MARKET CONNECT ════════ */}
        <section className="st-section" style={{ background: '#f9fafb' }}>
          <div className="st-container">
            <div className="st-ai-grid">
              <AnimSection delay={100}>
                <div className="st-section-label">Market Connection</div>
                <div className="st-section-title">Real Prices. Real Buyers.</div>
                <div className="st-section-sub">
                  Access live Agmarknet commodity prices from across India — then list your produce and get discovered by verified buyers instantly.
                </div>
                <div className="st-ai-points">
                  {[
                    { icon: '📊', bg: '#fce7f3', title: 'Live Market Prices', desc: 'Data from 2000+ mandis across India, updated daily' },
                    { icon: '🔍', bg: '#cffafe', title: 'Smart Listings', desc: 'Quality-verified listings that buyers can trust' },
                    { icon: '💬', bg: '#ede9fe', title: 'Direct Chat', desc: 'Talk to buyers in real-time without middlemen' },
                  ].map((pt, i) => (
                    <div key={i} className="st-ai-point">
                      <div className="st-ai-point-icon" style={{ background: pt.bg }}>{pt.icon}</div>
                      <div>
                        <div className="st-ai-point-title">{pt.title}</div>
                        <div className="st-ai-point-desc">{pt.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </AnimSection>
              <AnimSection>
                <img src="/market_connect.png" alt="Market Connection" className="st-ai-img" />
              </AnimSection>
            </div>
          </div>
        </section>

        {/* ════════ ROLES ════════ */}
        <section id="about" className="st-section st-roles">
          <div className="st-roles-blob" />
          <div className="st-container" style={{ position: 'relative', zIndex: 1 }}>
            <AnimSection style={{ textAlign: 'center' }}>
              <div className="st-section-label" style={{ color: '#4ade80' }}>{t('landing.profileTitle') || 'Built for Everyone'}</div>
              <div className="st-section-title" style={{ color: '#fff', textAlign: 'center' }}>Who Uses Agri-Connect?</div>
            </AnimSection>
            <div className="st-roles-grid">
              {[
                {
                  icon: '👨‍🌾', color: '#4ade80',
                  title: 'Farmers',
                  desc: t('landing.profileFarmers') || 'Upload produce, check quality instantly, get AI-recommended prices, and sell directly to buyers nationwide.',
                },
                {
                  icon: '🛒', color: '#60a5fa',
                  title: 'Buyers',
                  desc: t('landing.profileBuyers') || 'Browse quality-verified listings, chat directly with farmers, and purchase fresh produce at fair prices.',
                },
                {
                  icon: '🧑‍💼', color: '#c084fc',
                  title: 'Administrators',
                  desc: t('landing.profileAdmins') || 'Manage the platform, set daily price benchmarks, oversee quality standards, and monitor market health.',
                },
              ].map((r, i) => (
                <AnimSection key={i} delay={i * 100}>
                  <div className="st-role-card">
                    <div className="st-role-icon">{r.icon}</div>
                    <div className="st-role-title" style={{ color: r.color }}>{r.title}</div>
                    <div className="st-role-desc">{r.desc}</div>
                  </div>
                </AnimSection>
              ))}
            </div>
          </div>
        </section>

        {/* ════════ FINAL CTA ════════ */}
        <section className="st-section st-cta">
          <div className="st-container">
            <AnimSection style={{ textAlign: 'center' }}>
              <h2>Ready to Get Started?</h2>
              <p>{t('landing.profileCta') || 'Join thousands of farmers and buyers on India\'s smartest agricultural platform.'}</p>
              <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button className="st-btn-primary" onClick={() => nav('/register')}>
                  {t('app.createAccount')} →
                </button>
                <button className="st-btn-secondary" onClick={() => nav('/login')}>
                  {t('app.login')}
                </button>
              </div>
            </AnimSection>
          </div>
        </section>
      </div>
    </>
  )
}

export default Start
