import { useState, useEffect } from "react";
import { Routes, Route } from "react-router";
import { AnimatePresence, motion } from "motion/react";
import { getTheme, NAV_LINKS } from "./data/constants";

// Layout & Shared
import { Navbar } from "./components/layout/Navbar";
import { Footer } from "./components/layout/Footer";
import { ScrollToTop } from "./components/shared/ScrollToTop";
import { LoadingScreen } from "./components/shared/LoadingScreen";

// Pages
import { DashboardPage } from "./pages/DashboardPage";
import { AccountPage } from "./pages/AccountPage";
import { FeedbackPage } from "./pages/FeedbackPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";

export default function App() {
  const [dark, setDark] = useState(false);
  const [activeNav, setActiveNav] = useState(NAV_LINKS[0].label);
  const [isLoading, setIsLoading] = useState(true);

  const theme = getTheme(dark);

  // Sync dark mode class on document element for tailwind
  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [dark]);

  // Hide loading screen after 2.5 seconds
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  const decorativeBackgroundSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000">
      <rect width="1600" height="1000" fill="transparent"/>
      <circle cx="220" cy="220" r="220" fill="#dbeafe" fill-opacity="0.6"/>
      <circle cx="1420" cy="180" r="180" fill="#dcfce7" fill-opacity="0.45"/>
      <circle cx="1280" cy="780" r="240" fill="#bfdbfe" fill-opacity="0.35"/>
      <g fill="none" stroke="#4f46e5" stroke-opacity="0.18" stroke-width="10">
        <circle cx="320" cy="320" r="92" />
        <circle cx="320" cy="320" r="56" />
        <path d="M250 320h140" />
        <path d="M320 250v140" />
      </g>
      <g transform="translate(980 220)">
        <rect x="0" y="40" width="220" height="160" rx="40" fill="#ffffff" fill-opacity="0.82" />
        <rect x="34" y="14" width="150" height="88" rx="28" fill="#bfdbfe" fill-opacity="0.8" />
        <rect x="70" y="112" width="78" height="84" rx="18" fill="#dcfce7" fill-opacity="0.88" />
        <path d="M120 30c20 0 36 16 36 36" stroke="#22c55e" stroke-width="12" stroke-linecap="round" fill="none" />
      </g>
      <g transform="translate(250 670)">
        <ellipse cx="130" cy="110" rx="120" ry="92" fill="#ffffff" fill-opacity="0.75" />
        <ellipse cx="130" cy="110" rx="78" ry="54" fill="#fef3c7" fill-opacity="0.95" />
        <path d="M90 42c20-38 55-52 84-34" stroke="#16a34a" stroke-width="16" stroke-linecap="round" fill="none" />
        <path d="M74 92c20 20 40 28 60 28c24 0 42-10 60-28" stroke="#3b82f6" stroke-width="12" stroke-linecap="round" fill="none" />
      </g>
      <g transform="translate(1100 620)">
        <path d="M70 20c35-22 86-20 118 10c22 19 30 48 22 76c-10 37-48 60-88 60c-47 0-88-24-93-68c-4-32 10-59 41-78Z" fill="#ffffff" fill-opacity="0.8" />
        <path d="M78 38c22-18 57-21 83-8c17 8 31 24 35 43" stroke="#22c55e" stroke-width="10" stroke-linecap="round" fill="none" />
        <path d="M90 102c18 20 34 30 62 30" stroke="#60a5fa" stroke-width="10" stroke-linecap="round" fill="none" />
      </g>
      <g transform="translate(720 760)">
        <path d="M50 120c0-50 40-90 90-90h30c50 0 90 40 90 90v20H50z" fill="#dcfce7" fill-opacity="0.75" />
        <rect x="60" y="92" width="158" height="78" rx="28" fill="#ffffff" fill-opacity="0.8" />
        <rect x="92" y="40" width="94" height="58" rx="16" fill="#bfdbfe" fill-opacity="0.9" />
      </g>
      <g opacity="0.6">
        <path d="M1400 330c28-70 86-108 154-108" stroke="#16a34a" stroke-width="10" stroke-linecap="round" fill="none" />
        <path d="M1420 310c26 0 46 20 46 46" stroke="#3b82f6" stroke-width="10" stroke-linecap="round" fill="none" />
      </g>
    </svg>`;
  const decorativeBackground = `url("data:image/svg+xml,${encodeURIComponent(decorativeBackgroundSvg)}")`;

  return (
    <>
      <AnimatePresence mode="wait">
        {isLoading && <LoadingScreen />}
      </AnimatePresence>

      {!isLoading && (
        <div
          className={`relative min-h-screen transition-colors duration-300 antialiased flex flex-col overflow-hidden ${dark ? 'dark' : ''}`}
          style={{ background: theme.bg, color: theme.textMain, fontFamily: "'Inter', sans-serif" }}
        >
          <div
            aria-hidden="true"
            className="fixed inset-0 pointer-events-none z-0 opacity-100"
            style={{
              backgroundImage: `linear-gradient(135deg, rgba(219,234,254,0.95) 0%, rgba(220,252,231,0.88) 50%, rgba(191,219,254,0.9) 100%), ${decorativeBackground}`,
              backgroundSize: "cover, cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
              transform: "scale(1.03)",
            }}
          />
          <div className="fixed inset-0 pointer-events-none z-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.65),_transparent_45%),radial-gradient(circle_at_bottom_right,_rgba(255,255,255,0.35),_transparent_40%)]" />
          
          <motion.div
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
            className="relative z-50"
          >            <Navbar 
              theme={theme} 
              activeNav={activeNav} 
              setActiveNav={setActiveNav} 
              dark={dark} 
              setDark={setDark} 
            />
          </motion.div>
          
          <motion.div
            initial={{ y: 24, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="relative z-10 flex-1"
          >
            <Routes>
              <Route path="/" element={<DashboardPage theme={theme} />} />
              <Route path="/account" element={<AccountPage theme={theme} />} />
              <Route path="/feedback" element={<FeedbackPage theme={theme} />} />
              <Route path="/login" element={<LoginPage theme={theme} />} />
              <Route path="/register" element={<RegisterPage theme={theme} />} />
            </Routes>
          </motion.div>

          <motion.div
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.75, delay: 0.3, ease: "easeOut" }}
            className="relative z-10"
          >
            <Footer theme={theme} />
          </motion.div>
          
          <ScrollToTop />
        </div>
      )}
    </>
  );
}
