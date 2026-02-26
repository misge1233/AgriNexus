import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './Landing.css';

const LANG_KEY = 'agrinexus_landing_lang';

const translations = {
  en: {
    badge: 'Smart farming for Africa',
    badgeAi: 'Powered by AI & open data',
    title1: 'Grow smarter.',
    title2: 'Harvest stronger.',
    sub: 'Weather, soil, fertilizer, and crop health in one place—so you make better decisions and boost yields.',
    dataWeather: 'Weather',
    dataSoil: 'Soil',
    dataCropHealth: 'Crop health',
    dataFloodRisk: 'Flood risk',
    ctaGetStarted: 'Get Started — It\'s free',
    ctaSignIn: 'Sign In',
    ctaGetStartedShort: 'Get Started',
    featuresHeadline: 'Everything you need in one platform',
    featuresSub: 'Built for farmers and advisors across Africa.',
    ctaBlockTitle: 'Ready to grow with data?',
    ctaBlockSub: 'Create a free account and get recommendations in minutes.',
    ctaBlockButton: 'Create free account',
    footerSignIn: 'Sign In',
    language: 'Language',
    languageEnglish: 'English',
    languageAmharic: 'Amharic',
    features: [
      { icon: '🌾', title: 'Smart Fertilizer', description: 'AI-powered recommendations by crop, location, and soil—so you apply the right nutrients at the right time.' },
      { icon: '🌤️', title: 'Weather & Flood', description: 'Hyperlocal weather and flood forecasts to plan planting, irrigation, and harvest with confidence.' },
      { icon: '🌱', title: 'Soil & Land', description: 'Soil type and deforestation insights for your coordinates so you know your land better.' },
      { icon: '🩺', title: 'Crop Health', description: 'Upload a photo for instant crop health analysis and early warning of pests or disease.' },
    ],
  },
  am: {
    badge: 'ብቃት ያለው ግብርና ለአፍሪካ',
    badgeAi: 'በAI እና ክፍት መረጃ ይጎላል',
    title1: 'ብቃት ብለው ያድጉ።',
    title2: 'ጠንካራ ሰብል ይሰብሉ።',
    sub: 'የአየር ሁኔታ፣ አፈር፣ ማዳበሪያ እና የሰብል ጤና በአንድ ቦታ—በተሻለ ውሳኔ እና ከፍተኛ ምርት ያግኙ።',
    dataWeather: 'የአየር ሁኔታ',
    dataSoil: 'አፈር',
    dataCropHealth: 'የሰብል ጤና',
    dataFloodRisk: 'የጭሰር አደጋ',
    ctaGetStarted: 'ጀምር — በነጻ ነው',
    ctaSignIn: 'ግባ',
    ctaGetStartedShort: 'ጀምር',
    featuresHeadline: 'ሁሉም የሚፈልጉት በአንድ መድረክ',
    featuresSub: 'ለአፍሪካ አርሶ አረቦች እና አማራጮች የተሠራ።',
    ctaBlockTitle: 'በመረጃ ለመድረስ ዝግጁ?',
    ctaBlockSub: 'ነጻ መለያ ይፍጠሩ እና በጥቂት ደቂቃዎች ምክረ ሀሳብ ያግኙ።',
    ctaBlockButton: 'ነጻ መለያ ፍጠር',
    footerSignIn: 'ግባ',
    language: 'ቋንቋ',
    languageEnglish: 'English',
    languageAmharic: 'አማርኛ',
    features: [
      { icon: '🌾', title: 'ብቃት ማዳበሪያ', description: 'በሰብል፣ ቦታ እና አፈር በAI የሚመከር ማዳበሪያ—ትክክለኛ ንጥረ ነገሮችን በትክክለኛ ጊዜ ይጠቀሙ።' },
      { icon: '🌤️', title: 'የአየር ሁኔታ እና ጭሰር', description: 'ለመትከል፣ ማጠር እና ማጨድ ብቃት ያለው የአየር ሁኔታ እና የጭሰር ትንበያ።' },
      { icon: '🌱', title: 'አፈር እና መሬት', description: 'የአፈር አይነት እና የጫካ ለውጥ ግንዛቤ ለቦታዎ ያግኙ።' },
      { icon: '🩺', title: 'የሰብል ጤና', description: 'ፎቶ ይጫኑ ለፈጣን የሰብል ጤና ትንታኔ እና ለበሽታ ማስጠንቀቂያ።' },
    ],
  },
};

export default function Landing() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      return saved === 'am' ? 'am' : 'en';
    } catch {
      return 'en';
    }
  });
  const langRef = useRef(null);

  useEffect(() => {
    const nav = document.querySelector('.landing-nav');
    if (!nav) return;
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch (_) {}
  }, [lang]);

  useEffect(() => {
    const close = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) setLangOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const t = translations[lang];

  return (
    <div className="landing" lang={lang === 'am' ? 'am' : 'en'}>
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <a href="/" className="landing-logo" aria-label="AgriNexus Africa Home">
            <span className="landing-logo-icon">🌱</span>
            <span className="landing-logo-text">AgriNexus Africa</span>
          </a>
          <button
            type="button"
            className="landing-nav-toggle"
            aria-expanded={menuOpen}
            aria-label="Toggle menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span className="landing-nav-toggle-line" />
            <span className="landing-nav-toggle-line" />
            <span className="landing-nav-toggle-line" />
          </button>
          <nav className={`landing-nav-links ${menuOpen ? 'open' : ''}`}>
            <div className="landing-lang-wrap" ref={langRef}>
              <span className="landing-lang-label">{t.language}:</span>
              <button
                type="button"
                className="landing-lang-toggle"
                aria-expanded={langOpen}
                aria-haspopup="listbox"
                aria-label={t.language}
                onClick={() => setLangOpen(!langOpen)}
              >
                {lang === 'am' ? t.languageAmharic : t.languageEnglish}
              </button>
              {langOpen && (
                <ul className="landing-lang-dropdown" role="listbox">
                  <li role="option" aria-selected={lang === 'en'}>
                    <button type="button" onClick={() => { setLang('en'); setLangOpen(false); setMenuOpen(false); }}>
                      English
                    </button>
                  </li>
                  <li role="option" aria-selected={lang === 'am'}>
                    <button type="button" onClick={() => { setLang('am'); setLangOpen(false); setMenuOpen(false); }}>
                      አማርኛ
                    </button>
                  </li>
                </ul>
              )}
            </div>
            <button type="button" className="landing-nav-btn secondary" onClick={() => { setMenuOpen(false); navigate('/login'); }}>
              {t.ctaSignIn}
            </button>
            <button type="button" className="landing-nav-btn primary" onClick={() => { setMenuOpen(false); navigate('/login'); }}>
              {t.ctaGetStartedShort}
            </button>
          </nav>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-hero-bg" aria-hidden="true" />
        <div className="landing-hero-content">
          <div className="landing-hero-badges">
            <span className="landing-hero-badge">{t.badge}</span>
            <span className="landing-hero-badge landing-hero-badge-ai">{t.badgeAi}</span>
          </div>
          <h1 className="landing-hero-title">
            {t.title1}
            <span className="landing-hero-title-accent">{t.title2}</span>
          </h1>
          <p className="landing-hero-sub">{t.sub}</p>
          <p className="landing-hero-data-line">
            <span>{t.dataWeather}</span><span className="landing-hero-dot" aria-hidden>·</span>
            <span>{t.dataSoil}</span><span className="landing-hero-dot" aria-hidden>·</span>
            <span>{t.dataCropHealth}</span><span className="landing-hero-dot" aria-hidden>·</span>
            <span>{t.dataFloodRisk}</span>
          </p>
          <div className="landing-hero-ctas">
            <button type="button" className="landing-cta primary" onClick={() => navigate('/login')}>
              {t.ctaGetStarted}
            </button>
            <button type="button" className="landing-cta secondary" onClick={() => navigate('/login')}>
              {t.ctaSignIn}
            </button>
          </div>
        </div>
        <div className="landing-hero-visual" aria-hidden="true">
          <div className="landing-hero-grid" />
          <div className="landing-hero-orb landing-hero-orb-1" />
          <div className="landing-hero-orb landing-hero-orb-2" />
          <div className="landing-hero-orb landing-hero-orb-3" />
          <div className="landing-hero-nodes">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => (
              <div key={i} className="landing-hero-node" style={{ '--i': i }} />
            ))}
          </div>
          <div className="landing-hero-panel landing-hero-panel-1" />
          <div className="landing-hero-panel landing-hero-panel-2" />
          <div className="landing-hero-panel landing-hero-panel-3" />
        </div>
      </section>

      <section className="landing-features">
        <div className="landing-features-inner">
          <h2 className="landing-features-headline">{t.featuresHeadline}</h2>
          <p className="landing-features-sub">{t.featuresSub}</p>
          <div className="landing-features-grid">
            {t.features.map((f) => (
              <article key={f.title} className="landing-feature">
                <div className="landing-feature-icon">{f.icon}</div>
                <h3 className="landing-feature-title">{f.title}</h3>
                <p className="landing-feature-desc">{f.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-cta-block">
        <div className="landing-cta-block-inner">
          <h2 className="landing-cta-block-title">{t.ctaBlockTitle}</h2>
          <p className="landing-cta-block-sub">{t.ctaBlockSub}</p>
          <button type="button" className="landing-cta primary large" onClick={() => navigate('/login')}>
            {t.ctaBlockButton}
          </button>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <span className="landing-logo-text">AgriNexus Africa</span>
          <button type="button" className="landing-footer-login" onClick={() => navigate('/login')}>
            {t.footerSignIn}
          </button>
        </div>
      </footer>
    </div>
  );
}
