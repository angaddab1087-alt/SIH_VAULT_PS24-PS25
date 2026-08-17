import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  problemStatements2024,
  problemStatements2025,
  buildFormUrl,
  type ProblemStatement,
} from './data/problemStatements';
import { generateProblemStatementPDF } from './utils/pdfGenerator';
import ParticleBackground from './components/ParticleBackground';
import {
  sanitizeSearchQuery,
  sanitizeHtml,
  stripHtmlTags,
  sanitizeUrl,
  globalRateLimiter,
} from './utils/security';

const WHATSAPP_COMMUNITY_URL = 'https://chat.whatsapp.com/Lv5nUUX88Gu5kW5FMBYRJD?s=cl&p=a&ilr=0';

function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={`${className} fill-current`} viewBox="0 0 24 24">
      <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.664-.699c.971.554 1.71.849 2.796.849 3.182 0 5.768-2.587 5.769-5.766.001-3.182-2.585-5.769-5.769-5.769zm3.435 8.243c-.145.407-.841.776-1.164.819-.323.042-.746.06-2.434-.633-1.688-.694-2.766-2.417-2.85-2.529-.084-.112-.684-.912-.684-1.74 0-.828.435-1.236.59-1.396.155-.16.338-.2.45-.2.113 0 .225.001.324.006.104.005.244-.04.381.292.145.352.496 1.21.54 1.3.044.09.073.195.014.312-.059.117-.089.19-.176.292-.088.102-.185.228-.264.306-.088.087-.18.182-.077.359.103.177.458.756.983 1.224.675.602 1.244.788 1.421.876.177.088.281.074.385-.045.104-.119.444-.517.562-.695.118-.178.237-.148.398-.089.161.059 1.022.482 1.198.57.176.088.294.133.337.207.044.074.044.43-.101.837zM12 2C6.477 2 2 6.477 2 12c0 1.891.526 3.66 1.438 5.168L2 22l4.982-1.396C8.423 21.493 10.153 22 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2z" />
    </svg>
  );
}

export default function App() {
  const [selectedYear, setSelectedYear] = useState<'2025' | '2024'>('2025');
  const [selectedPS, setSelectedPS] = useState<ProblemStatement | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | 'Hardware' | 'Software'>('All');
  const [toast, setToast] = useState<{ text: string; icon?: string; id: number } | null>(null);
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const showToast = (text: string, icon: string = 'check_circle') => {
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    setToast({ text, icon, id: Date.now() });
    toastTimeoutRef.current = setTimeout(() => {
      setToast(null);
    }, 2800);
  };

  const handleCopyLink = () => {
    try {
      navigator.clipboard.writeText(window.location.href);
      showToast('Vault link copied! Share with your team members', 'link');
    } catch (e) {
      showToast('Link copied to clipboard', 'content_copy');
    }
  };

  const handleSharePS = async (item: ProblemStatement, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const shareData = {
      title: `${item.id}: ${item.title} - SIH Vault`,
      text: `SIH Problem Statement ${item.id} (${item.category} | ${item.org}):\n"${item.title}"\n\nExplore full details on SIH Vault:`,
      url: window.location.href,
    };

    if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
        showToast(`Shared ${item.id} with teammates!`, 'share');
        return;
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          copyShareFallback(item);
        }
      }
    } else {
      copyShareFallback(item);
    }
  };

  const copyShareFallback = (item: ProblemStatement) => {
    const shareText = `SIH Problem Statement ${item.id} (${item.category} | ${item.org}):\n"${item.title}"\n\nLink: ${window.location.href}`;
    navigator.clipboard.writeText(shareText);
    showToast(`Copied ${item.id} summary & link to share!`, 'share');
  };

  const handleDownloadPDF = (item: ProblemStatement, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    // Enforce rate limit (max 5 PDF exports per 30s)
    const rateCheck = globalRateLimiter.checkLimit('pdf-download', 5, 30000);
    if (!rateCheck.allowed) {
      showToast(`Please wait ${rateCheck.retryAfterSec}s before exporting another PDF`, 'hourglass_empty');
      return;
    }

    try {
      generateProblemStatementPDF(item, selectedYear);
      showToast(`Downloaded dossier PDF for ${stripHtmlTags(item.id)}!`, 'picture_as_pdf');
    } catch (err) {
      showToast('Failed to generate PDF document', 'error');
    }
  };

  const handleRegistrationClick = (e: React.MouseEvent) => {
    if (daysLeft.isExpired) {
      e.preventDefault();
      showToast('Registration closed on 26th August 2026 (11:59 PM IST)', 'lock_clock');
    }
  };

  const handleWhatsAppClick = (e: React.MouseEvent) => {
    if (daysLeft.isExpired) {
      e.preventDefault();
      showToast('SIH 2026 Community invites concluded on 26th August 2026', 'lock');
    }
  };

  const currentDataset = selectedYear === '2025' ? problemStatements2025 : problemStatements2024;

  const sanitizedQuery = sanitizeSearchQuery(searchQuery).toLowerCase();

  const filteredStatements = currentDataset.filter((item) => {
    const matchesCategory =
      selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch =
      sanitizedQuery === '' ||
      item.id.toLowerCase().includes(sanitizedQuery) ||
      item.title.toLowerCase().includes(sanitizedQuery) ||
      item.org.toLowerCase().includes(sanitizedQuery) ||
      item.description.toLowerCase().includes(sanitizedQuery);
    return matchesCategory && matchesSearch;
  });

  // Countdown to 26th August 2026 registration deadline & elapsed percentage
  const [daysLeft, setDaysLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    percentElapsed: number;
    isExpired: boolean;
  }>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    percentElapsed: 0,
    isExpired: false,
  });

  useEffect(() => {
    // Official registration began on 14th August 2026 and closes on 26th August 2026
    const startDate = new Date('2026-08-14T00:00:00');
    const targetDate = new Date('2026-08-26T23:59:59');

    const updateCountdown = () => {
      const now = new Date().getTime();
      const difference = targetDate.getTime() - now;
      const totalSpan = targetDate.getTime() - startDate.getTime();
      const elapsed = Math.max(0, now - startDate.getTime());
      const percentElapsed = Math.min(100, Math.max(0, Math.round((elapsed / totalSpan) * 100)));

      if (difference <= 0) {
        setDaysLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, percentElapsed: 100, isExpired: true });
        return;
      }
      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const seconds = Math.floor((difference / 1000) % 60);
      setDaysLeft({ days, hours, minutes, seconds, percentElapsed, isExpired: false });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // Lock body scroll when modal is open & listen for ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedPS(null);
      }
    };

    if (selectedPS) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedPS]);

  const handleCopyId = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    showToast(`Copied Problem Statement ID: ${id}`, 'content_copy');
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-[100dvh] bg-[#0A0A0F] text-[#e4e1e9] relative selection:bg-[#6366f1]/30 selection:text-white flex flex-col justify-between overflow-x-hidden font-sans pb-safe">
      {/* Dynamic Interactive Particle Animation Layer */}
      <ParticleBackground />

      {/* Background Ambient Glow Blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 left-1/4 w-[320px] sm:w-[650px] h-[320px] sm:h-[650px] bg-gradient-to-br from-[#4f46e5]/20 to-[#06b6d4]/10 rounded-full blur-[100px] sm:blur-[140px] animate-glow-1" />
        <div className="absolute top-1/3 -right-32 w-[280px] sm:w-[550px] h-[280px] sm:h-[550px] bg-gradient-to-tl from-[#0891b2]/15 to-[#6366f1]/15 rounded-full blur-[110px] sm:blur-[150px] animate-glow-2" />
        <div className="absolute -bottom-40 left-1/3 w-[260px] sm:w-[500px] h-[260px] sm:h-[500px] bg-[#6366f1]/10 rounded-full blur-[100px]" />
      </div>

      {/* Main Container */}
      <main className="relative z-10 w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-8 pb-16 sm:pb-20 flex-1 space-y-8 sm:space-y-12">
        {/* Responsive Top Brand Navigation Bar */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 sm:pb-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 sm:w-12 sm:h-12 shrink-0 flex items-center justify-center">
              {/* White glow effect */}
              <div className="absolute inset-0 bg-white opacity-40 blur-[12px] rounded-full"></div>
              {/* Logo image */}
              <img src="/sih.png" alt="Logo" className="relative z-10 w-full h-full object-contain drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <span className="text-base sm:text-xl font-bold tracking-tight text-white font-heading">
                  SIH Vault
                </span>
                <span className="text-[9px] sm:text-[10px] font-mono px-1.5 sm:px-2 py-0.5 rounded-full bg-[#38bdf8]/15 border border-[#38bdf8]/30 text-[#38bdf8] font-bold shrink-0">
                  2024 &amp; 2025
                </span>
              </div>
              <span className="block text-[10px] sm:text-[11px] font-mono text-[#94a3b8] -mt-0.5 truncate">
                Top 20 Winning Problem Statements
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 flex-wrap self-stretch sm:self-auto justify-between sm:justify-end">
            <div className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.03] border border-white/10 text-[11px] font-mono text-[#94a3b8]">
              {daysLeft.isExpired ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  <span className="text-rose-400 font-bold">Registration Closed</span>
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Registration Active</span>
                </>
              )}
            </div>

            {/* WhatsApp Community Direct Link */}
            {daysLeft.isExpired ? (
              <button
                onClick={handleWhatsAppClick}
                title="Community invites closed after deadline"
                className="flex-1 sm:flex-none px-2.5 sm:px-3.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold text-[#94a3b8] bg-white/5 border border-white/10 opacity-60 cursor-not-allowed flex items-center justify-center gap-1.5 shrink-0"
              >
                <WhatsAppIcon className="w-3.5 h-3.5 text-[#94a3b8] shrink-0" />
                <span className="truncate">Community (Closed)</span>
              </button>
            ) : (
              <a
                href={WHATSAPP_COMMUNITY_URL}
                target="_blank"
                rel="noopener noreferrer"
                title="Join official SIH 2026 WhatsApp Community"
                className="flex-1 sm:flex-none px-2.5 sm:px-3.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold text-[#25D366] bg-[#25D366]/10 hover:bg-[#25D366]/20 border border-[#25D366]/30 shadow-sm transition-all flex items-center justify-center gap-1.5 active:scale-95 group shrink-0"
              >
                <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366] group-hover:scale-110 transition-transform shrink-0" />
                <span className="truncate">WhatsApp Group</span>
              </a>
            )}

            {/* Copy Link Button for Team Accessibility */}
            <button
              onClick={handleCopyLink}
              title="Copy direct share link for team members"
              className="flex-1 sm:flex-none px-2.5 sm:px-3.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold text-[#f1f5f9] bg-white/10 hover:bg-white/15 border border-white/15 hover:border-cyan-400/50 shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 group shrink-0"
            >
              <span className="material-symbols-outlined text-[15px] text-[#38bdf8] group-hover:rotate-45 transition-transform shrink-0">
                link
              </span>
              <span>Copy Link</span>
            </button>

            <a
              href="#registration-hub"
              className="px-2.5 sm:px-3.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold text-[#cbd5e1] hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors flex items-center gap-1 shrink-0"
            >
              <span>Deadlines</span>
              <span className="material-symbols-outlined text-[14px]">arrow_downward</span>
            </a>
          </div>
        </header>

        {/* Hero Section */}
        <section className="text-center max-w-3xl mx-auto pt-1 sm:pt-2 space-y-3 sm:space-y-4 px-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-[10px] sm:text-xs font-mono text-[#818cf8] max-w-full">
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#38bdf8] animate-pulse shrink-0" />
            <span className="truncate">Curated Grand Finale Winning Challenges</span>
          </div>

          <h1 className="text-3xl min-[480px]:text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white font-heading leading-tight">
            The Ultimate <span className="text-gradient">SIH Vault</span>
          </h1>

          <p className="text-xs min-[480px]:text-sm sm:text-base md:text-lg text-[#94a3b8] leading-relaxed max-w-2xl mx-auto">
            Explore 20 of the most impactful, high-challenge problem statements from Smart India Hackathon 2024 &amp; 2025. Review technical specs, analyze scopes, and register your team.
          </p>
        </section>

        {/* Registration Command Hub & Live Countdown Banner */}
        <section id="registration-hub" className="max-w-4xl mx-auto w-full">
          <div className="relative group p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-white/[0.07] via-white/[0.03] to-white/[0.01] border border-[#06b6d4]/40 shadow-[0_0_50px_-10px_rgba(6,182,212,0.25)] hover:shadow-[0_0_60px_rgba(99,102,241,0.35)] transition-all duration-300 backdrop-blur-2xl overflow-hidden space-y-5 sm:space-y-6">
            {/* Ambient Shimmer Background */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#4f46e5]/10 via-[#06b6d4]/10 to-[#ec4899]/10 opacity-60 animate-pulse pointer-events-none" />

            {/* Top Row: Header & Team Leader Instruction Badges */}
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-mono font-bold uppercase tracking-wider text-[#38bdf8] bg-[#06b6d4]/15 px-2.5 py-1 rounded-lg border border-[#06b6d4]/30">
                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#38bdf8] animate-ping" />
                    SIH Team Registration Cycle
                  </span>
                  <span className="text-[10px] sm:text-xs font-mono text-[#94a3b8]">
                    Official Submission Portal
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-white font-heading">
                  Team Registration Deadline &amp; Portal
                </h2>
              </div>

              {/* Prominent Team Leader Only Notice */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] sm:text-xs font-medium backdrop-blur-md self-start md:self-auto">
                <span className="material-symbols-outlined text-[16px] sm:text-[18px] text-amber-400 shrink-0">
                  badge
                </span>
                <span>
                  <strong className="font-bold text-amber-200">Notice:</strong> Form to be filled by{' '}
                  <span className="underline font-bold decoration-amber-400">Team Leader only</span>
                </span>
              </div>
            </div>

            {/* Middle Row: Countdown Units + Direct Action Button */}
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 items-center">
              {/* Countdown Numbers Grid (2x2 on tiny screens, 4 cols on standard mobile/desktop) */}
              <div className="md:col-span-7 grid grid-cols-2 min-[420px]:grid-cols-4 gap-2 sm:gap-3">
                <div className="p-2.5 sm:p-4 rounded-xl sm:rounded-2xl bg-black/40 border border-white/10 text-center space-y-0.5 sm:space-y-1 shadow-inner">
                  <div className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white font-mono text-glow">
                    {daysLeft.days}
                  </div>
                  <div className="text-[9px] sm:text-[10px] md:text-xs font-mono uppercase tracking-wider text-[#94a3b8]">
                    Days
                  </div>
                </div>

                <div className="p-2.5 sm:p-4 rounded-xl sm:rounded-2xl bg-black/40 border border-white/10 text-center space-y-0.5 sm:space-y-1 shadow-inner">
                  <div className="text-xl sm:text-2xl md:text-3xl font-extrabold text-[#38bdf8] font-mono">
                    {daysLeft.hours}
                  </div>
                  <div className="text-[9px] sm:text-[10px] md:text-xs font-mono uppercase tracking-wider text-[#94a3b8]">
                    Hours
                  </div>
                </div>

                <div className="p-2.5 sm:p-4 rounded-xl sm:rounded-2xl bg-black/40 border border-white/10 text-center space-y-0.5 sm:space-y-1 shadow-inner">
                  <div className="text-xl sm:text-2xl md:text-3xl font-extrabold text-[#818cf8] font-mono">
                    {daysLeft.minutes}
                  </div>
                  <div className="text-[9px] sm:text-[10px] md:text-xs font-mono uppercase tracking-wider text-[#94a3b8]">
                    Mins
                  </div>
                </div>

                <div className="p-2.5 sm:p-4 rounded-xl sm:rounded-2xl bg-black/40 border border-white/10 text-center space-y-0.5 sm:space-y-1 shadow-inner">
                  <div className="text-xl sm:text-2xl md:text-3xl font-extrabold text-rose-400 font-mono">
                    {daysLeft.seconds}
                  </div>
                  <div className="text-[9px] sm:text-[10px] md:text-xs font-mono uppercase tracking-wider text-[#94a3b8]">
                    Secs
                  </div>
                </div>
              </div>

              {/* Direct Form CTA Button */}
              <div className="md:col-span-5 flex flex-col justify-center gap-2">
                {daysLeft.isExpired ? (
                  <button
                    onClick={handleRegistrationClick}
                    className="w-full py-3.5 sm:py-4 px-4 sm:px-6 rounded-xl sm:rounded-2xl bg-white/10 text-slate-400 border border-white/10 text-xs sm:text-sm font-bold tracking-wide flex items-center justify-center gap-2 cursor-not-allowed text-center select-none"
                  >
                    <span className="material-symbols-outlined text-[18px] sm:text-[20px] shrink-0 text-slate-400">lock</span>
                    <span className="truncate">Registration Closed</span>
                  </button>
                ) : (
                  <a
                    href="https://forms.gle/g37bqhU9UHZQpHqe8"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 sm:py-4 px-4 sm:px-6 rounded-xl sm:rounded-2xl bg-gradient-btn text-white text-xs sm:text-sm font-bold tracking-wide shadow-xl shadow-[#4f46e5]/40 hover:shadow-[#06b6d4]/50 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 border border-white/20 group text-center"
                  >
                    <span className="material-symbols-outlined text-[18px] sm:text-[20px] shrink-0">how_to_reg</span>
                    <span className="truncate">Register Team Form</span>
                    <span className="material-symbols-outlined text-[16px] sm:text-[18px] group-hover:translate-x-1 transition-transform shrink-0">
                      arrow_forward
                    </span>
                  </a>
                )}
                <span className="text-[10px] sm:text-[11px] font-mono text-center text-amber-300/90 flex items-center justify-center gap-1">
                  <span className="material-symbols-outlined text-[12px] sm:text-[13px] text-amber-400 shrink-0">
                    {daysLeft.isExpired ? 'lock_clock' : 'info'}
                  </span>
                  <span className="truncate">
                    {daysLeft.isExpired
                      ? 'Registration cycle ended on 26 Aug 2026 (11:59 PM)'
                      : 'To be filled by the Team Leader only'}
                  </span>
                </span>
              </div>
            </div>

            {/* Bottom Row: Cycle Progress Bar */}
            <div className="relative z-10 pt-3 sm:pt-4 border-t border-white/10 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between text-[11px] sm:text-xs font-mono gap-1 text-[#94a3b8]">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-400" />
                    <span>Begun: <strong>14 August 2026</strong></span>
                  </span>
                  <span>&bull;</span>
                  <span>Cycle Elapsed: <strong className="text-white">{daysLeft.percentElapsed}%</strong></span>
                </div>

                <div className="flex items-center gap-1.5 text-rose-300 font-bold">
                  <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-rose-500 animate-pulse" />
                  <span>
                    {daysLeft.isExpired ? 'Registration Closed' : 'Cutoff: 26 Aug 2026 (23:59 IST)'}
                  </span>
                </div>
              </div>

              {/* Dynamic Gradient Progress Track */}
              <div className="w-full h-2 sm:h-2.5 rounded-full bg-black/60 overflow-hidden p-[2px] border border-white/10">
                <div
                  className="h-full rounded-full transition-all duration-1000 bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500 shadow-sm"
                  style={{ width: `${Math.max(5, daysLeft.percentElapsed)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Dedicated WhatsApp Community Banner Card */}
          <div className="mt-4 p-4 sm:p-5 md:p-6 rounded-2xl bg-gradient-to-r from-[#25D366]/10 via-[#06b6d4]/10 to-[#4f46e5]/10 border border-[#25D366]/25 shadow-lg backdrop-blur-xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3.5 sm:gap-4">
            <div className="flex items-start sm:items-center gap-3 sm:gap-3.5 text-left">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-[#25D366]/20 border border-[#25D366]/40 flex items-center justify-center text-[#25D366] shrink-0 shadow-md">
                <WhatsAppIcon className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm sm:text-base font-bold text-white">
                    SIH 2026 WhatsApp Community
                  </h3>
                  <span
                    className={`text-[9px] sm:text-[10px] font-mono px-2 py-0.5 rounded-full font-bold border shrink-0 ${
                      daysLeft.isExpired
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                        : 'bg-[#25D366]/20 text-[#25D366] border-[#25D366]/30'
                    }`}
                  >
                    {daysLeft.isExpired ? 'Cycle Concluded' : 'Active Discussion'}
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-[#cbd5e1] leading-relaxed line-clamp-2 sm:line-clamp-none">
                  {daysLeft.isExpired
                    ? 'The official registration window and community team-building phase for SIH 2026 have now concluded.'
                    : 'Connect with fellow participants, find teammates, discuss problem statement technical approaches, and receive live updates.'}
                </p>
              </div>
            </div>

            {daysLeft.isExpired ? (
              <button
                onClick={handleWhatsAppClick}
                className="w-full sm:w-auto px-4 sm:px-5 py-2.5 rounded-xl bg-white/10 border border-white/10 text-slate-400 font-bold text-xs sm:text-sm tracking-wide flex items-center justify-center gap-2 shrink-0 cursor-not-allowed opacity-70 select-none"
              >
                <span className="material-symbols-outlined text-[16px]">lock</span>
                <span>Community Closed</span>
              </button>
            ) : (
              <a
                href={WHATSAPP_COMMUNITY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-4 sm:px-5 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-slate-950 font-bold text-xs sm:text-sm tracking-wide shadow-lg shadow-[#25D366]/25 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer"
              >
                <WhatsAppIcon className="w-4 h-4 text-slate-950 shrink-0" />
                <span>Join WhatsApp Group</span>
                <span className="material-symbols-outlined text-[15px]">open_in_new</span>
              </a>
            )}
          </div>
        </section>

        {/* Problem Statements Explorer Section */}
        <section className="space-y-6 sm:space-y-8 pt-2 sm:pt-4">
          {/* Section Header & Segmented Tab Control */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 pb-2 border-b border-white/5">
            <div>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-white font-heading">
                Winning Problem Statements
              </h2>
              <p className="text-xs sm:text-sm text-[#94a3b8] mt-0.5 sm:mt-1">
                Select an edition to view the 10 curated challenges with full technical descriptions.
              </p>
            </div>

            {/* Segmented Tab Control (Adapts full-width grid on mobile, inline-flex on desktop) */}
            <div className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex p-1 sm:p-1.5 rounded-xl sm:rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-xl shadow-2xl relative self-stretch sm:self-auto">
              <button
                onClick={() => setSelectedYear('2025')}
                className={`relative z-10 px-3 sm:px-6 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer ${
                  selectedYear === '2025'
                    ? 'text-white shadow-lg'
                    : 'text-[#94a3b8] hover:text-white'
                }`}
              >
                <span>2025 Edition</span>
                <span
                  className={`text-[9px] sm:text-[10px] font-mono px-1.5 py-0.5 rounded transition-colors ${
                    selectedYear === '2025'
                      ? 'bg-white/20 text-white'
                      : 'bg-white/5 text-[#94a3b8]'
                  }`}
                >
                  10
                </span>
                {selectedYear === '2025' && (
                  <motion.div
                    layoutId="activeTabBadge"
                    className="absolute inset-0 bg-gradient-to-r from-[#4f46e5] to-[#0891b2] rounded-lg sm:rounded-xl -z-10 shadow-md"
                    transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                  />
                )}
              </button>

              <button
                onClick={() => setSelectedYear('2024')}
                className={`relative z-10 px-3 sm:px-6 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer ${
                  selectedYear === '2024'
                    ? 'text-white shadow-lg'
                    : 'text-[#94a3b8] hover:text-white'
                }`}
              >
                <span>2024 Edition</span>
                <span
                  className={`text-[9px] sm:text-[10px] font-mono px-1.5 py-0.5 rounded transition-colors ${
                    selectedYear === '2024'
                      ? 'bg-white/20 text-white'
                      : 'bg-white/5 text-[#94a3b8]'
                  }`}
                >
                  10
                </span>
                {selectedYear === '2024' && (
                  <motion.div
                    layoutId="activeTabBadge"
                    className="absolute inset-0 bg-gradient-to-r from-[#4f46e5] to-[#0891b2] rounded-lg sm:rounded-xl -z-10 shadow-md"
                    transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                  />
                )}
              </button>
            </div>
          </div>

          {/* Quick Filters / Search Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
            <div className="relative flex-1">
              <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[18px] text-[#64748b]">
                search
              </span>
              <input
                type="text"
                placeholder={`Search ${selectedYear} problems, ministries, tech keywords...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-9 py-2 sm:py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs sm:text-sm text-white placeholder-[#64748b] focus:outline-none focus:border-[#38bdf8]/50 focus:ring-1 focus:ring-[#38bdf8]/30 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[#94a3b8] hover:text-white p-1"
                >
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0 self-stretch sm:self-auto justify-stretch sm:justify-start">
              {(['All', 'Hardware', 'Software'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`flex-1 sm:flex-none px-3 sm:px-3.5 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer text-center ${
                    selectedCategory === cat
                      ? cat === 'Hardware'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : cat === 'Software'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                        : 'bg-white/15 text-white border border-white/20'
                      : 'bg-white/[0.03] text-[#94a3b8] hover:text-white border border-transparent'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Problem Statements Grid */}
          <div>
            {filteredStatements.length === 0 ? (
              <div className="py-12 sm:py-16 text-center rounded-2xl glass-panel border border-white/5 space-y-3 px-4">
                <span className="material-symbols-outlined text-4xl text-[#64748b]">
                  search_off
                </span>
                <h3 className="text-base font-semibold text-white">No problem statements matched</h3>
                <p className="text-xs text-[#94a3b8] max-w-sm mx-auto">
                  Try clearing your search query or switching category filters.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                  }}
                  className="mt-2 px-4 py-2 rounded-lg text-xs font-semibold text-[#38bdf8] bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <motion.div
                layout
                className="grid grid-cols-1 min-[540px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5"
              >
                {filteredStatements.map((item, index) => {
                  const isHardware = item.category === 'Hardware';

                  return (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.25,
                        delay: Math.min(index * 0.03, 0.3),
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      onClick={() => setSelectedPS(item)}
                      className="glass-card rounded-2xl p-4 sm:p-5 cursor-pointer flex flex-col justify-between group select-none text-left active:scale-[0.99] transition-transform"
                    >
                      <div>
                        {/* Card Header: PS ID Badge + Category Tag */}
                        <div className="flex items-center justify-between gap-2 mb-2.5 sm:mb-3">
                          <button
                            onClick={(e) => handleCopyId(item.id, e)}
                            title={`Click to copy ${item.id}`}
                            className="font-mono text-xs font-bold px-2 sm:px-2.5 py-1 rounded-lg bg-white/5 hover:bg-[#6366f1]/20 border border-white/10 hover:border-[#818cf8]/50 text-[#818cf8] hover:text-white transition-all flex items-center gap-1 cursor-pointer active:scale-95"
                          >
                            <span>{item.id}</span>
                            <span className="material-symbols-outlined text-[13px] opacity-60 hover:opacity-100">
                              {copiedId === item.id ? 'check' : 'content_copy'}
                            </span>
                          </button>

                          <span
                            className={`text-[10px] sm:text-[11px] font-medium px-2 sm:px-2.5 py-0.5 rounded-full border ${
                              isHardware
                                ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                                : 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30'
                            }`}
                          >
                            {item.category}
                          </span>
                        </div>

                        {/* Card Title (Line-clamped to 2 lines) */}
                        <h3 className="text-xs sm:text-sm md:text-base font-bold text-white group-hover:text-[#38bdf8] transition-colors line-clamp-2 leading-snug">
                          {item.title}
                        </h3>
                      </div>

                      {/* Card Footer: Org name & Share Action */}
                      <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-white/5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0 flex-1">
                          <span className="material-symbols-outlined text-[14px] sm:text-[15px] text-[#64748b] shrink-0">
                            account_balance
                          </span>
                          <span className="text-[10px] sm:text-[11px] text-[#94a3b8] truncate font-medium">
                            {item.org}
                          </span>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={(e) => handleSharePS(item, e)}
                            title="Share problem statement with teammates"
                            className="px-2 py-1 rounded-lg bg-white/5 hover:bg-[#6366f1]/20 border border-white/10 hover:border-[#818cf8]/40 text-[#94a3b8] hover:text-[#38bdf8] transition-all flex items-center gap-1 text-[10px] sm:text-[11px] font-mono cursor-pointer active:scale-95 group/share"
                          >
                            <span className="material-symbols-outlined text-[13px] sm:text-[14px]">share</span>
                            <span className="text-[9px] sm:text-[10px] font-semibold">Share</span>
                          </button>

                          <span className="material-symbols-outlined text-[15px] sm:text-[16px] text-[#64748b] group-hover:text-white group-hover:translate-x-0.5 transition-all">
                            chevron_right
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </div>
        </section>
      </main>

      {/* Detail Modal with Expand / Collapse Animation */}
      <AnimatePresence>
        {selectedPS && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 md:p-6 overflow-hidden">
            {/* Blurred Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setSelectedPS(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md cursor-pointer"
            />

            {/* Modal Dialog Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 15 }}
              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              className="relative z-10 w-full max-w-3xl max-h-[92dvh] sm:max-h-[88dvh] glass-modal rounded-2xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl border border-white/15 bg-[#0e111a]/95"
            >
              {/* Modal Header */}
              <div className="p-4 sm:p-6 border-b border-white/10 flex items-start justify-between gap-4 bg-white/[0.02]">
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-[#6366f1]/20 border border-[#6366f1]/40 text-[#a5b4fc] tracking-wide">
                      {selectedPS.id}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                        selectedPS.category === 'Hardware'
                          ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                          : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                      }`}
                    >
                      {selectedPS.category}
                    </span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-[#94a3b8] border border-white/10">
                      SIH {selectedYear}
                    </span>
                  </div>

                  <h2 className="text-base sm:text-lg md:text-xl font-bold text-white font-heading leading-snug">
                    {selectedPS.title}
                  </h2>

                  <div className="flex items-center gap-1.5 text-xs text-[#94a3b8]">
                    <span className="material-symbols-outlined text-[16px] text-[#38bdf8] shrink-0">
                      account_balance
                    </span>
                    <span className="font-medium text-[#cbd5e1] truncate">{selectedPS.org}</span>
                  </div>
                </div>

                {/* Close Button */}
                <button
                  onClick={() => setSelectedPS(null)}
                  title="Close (Esc)"
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-[#94a3b8] hover:text-white transition-all cursor-pointer shrink-0 border border-white/10 hover:border-white/20 active:scale-95"
                >
                  <span className="material-symbols-outlined text-[20px] block">close</span>
                </button>
              </div>

              {/* Scrollable Inner Content Area */}
              <div className="p-4 sm:p-6 overflow-y-auto custom-scrollbar flex-1 space-y-4">
                {/* Quick Info Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 rounded-xl bg-white/[0.03] border border-white/10 text-xs">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono uppercase text-[#94a3b8]">Track Category</span>
                    <p className="font-semibold text-white">{selectedPS.category} Solution</p>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono uppercase text-[#94a3b8]">Issuing Authority</span>
                    <p className="font-semibold text-white truncate" title={selectedPS.org}>{selectedPS.org}</p>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono uppercase text-[#94a3b8]">Status</span>
                    <p className="font-semibold text-emerald-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Open for Intake
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-mono uppercase tracking-wider text-[#818cf8] font-bold mb-2 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[15px]">description</span>
                    <span>Problem Description &amp; Scope</span>
                  </h4>
                  <div className="p-3.5 sm:p-4 rounded-xl bg-white/[0.02] border border-white/5 text-xs sm:text-sm text-[#cbd5e1] leading-relaxed whitespace-pre-line">
                    {selectedPS.description}
                  </div>
                </div>
              </div>

              {/* Modal Footer with Actions */}
              <div className="p-3.5 sm:p-4 md:p-5 border-t border-white/10 bg-[#0A0A0F]/80 backdrop-blur-md flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                {/* Secondary Action Toolbar */}
                <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                  <button
                    onClick={(e) => handleCopyId(selectedPS.id, e)}
                    title={`Copy ID ${selectedPS.id}`}
                    className="px-2.5 sm:px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-xs font-mono text-[#cbd5e1] hover:text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 shrink-0"
                  >
                    <span className="material-symbols-outlined text-[15px] text-[#38bdf8]">
                      {copiedId === selectedPS.id ? 'check' : 'content_copy'}
                    </span>
                    <span>{copiedId === selectedPS.id ? 'Copied' : `Copy ${selectedPS.id}`}</span>
                  </button>

                  <button
                    onClick={(e) => handleSharePS(selectedPS, e)}
                    title="Share this problem statement"
                    className="px-2.5 sm:px-3 py-2 rounded-xl bg-white/5 hover:bg-[#6366f1]/20 border border-white/10 hover:border-[#818cf8]/40 text-xs text-[#cbd5e1] hover:text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 shrink-0"
                  >
                    <span className="material-symbols-outlined text-[15px] text-[#38bdf8]">share</span>
                    <span>Share</span>
                  </button>

                  <button
                    onClick={(e) => handleDownloadPDF(selectedPS, e)}
                    title="Download clean offline printable PDF summary dossier"
                    className="px-2.5 sm:px-3 py-2 rounded-xl bg-white/5 hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-400/40 text-xs text-[#cbd5e1] hover:text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 group/pdf shrink-0"
                  >
                    <span className="material-symbols-outlined text-[15px] text-[#38bdf8] group-hover/pdf:scale-110 transition-transform">
                      picture_as_pdf
                    </span>
                    <span>PDF</span>
                  </button>

                  {daysLeft.isExpired ? (
                    <button
                      onClick={handleWhatsAppClick}
                      title="Community invites closed"
                      className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-500 cursor-not-allowed opacity-60 flex items-center justify-center shrink-0"
                    >
                      <WhatsAppIcon className="w-4 h-4 text-slate-500" />
                    </button>
                  ) : (
                    <a
                      href={WHATSAPP_COMMUNITY_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Discuss this problem statement in WhatsApp Community"
                      className="p-2 rounded-xl bg-[#25D366]/10 hover:bg-[#25D366]/20 border border-[#25D366]/30 text-[#25D366] transition-all flex items-center justify-center cursor-pointer active:scale-95 shrink-0 hover:shadow-sm hover:shadow-[#25D366]/20"
                    >
                      <WhatsAppIcon className="w-4 h-4" />
                    </a>
                  )}
                </div>

                {/* Primary Registration Button */}
                <div className="shrink-0 flex justify-end">
                  {daysLeft.isExpired ? (
                    <button
                      onClick={handleRegistrationClick}
                      className="w-full sm:w-auto px-4 sm:px-5 py-2.5 rounded-xl bg-white/10 text-slate-400 border border-white/10 font-bold text-xs sm:text-sm tracking-wide flex items-center justify-center gap-2 cursor-not-allowed text-center select-none"
                    >
                      <span className="material-symbols-outlined text-[17px] shrink-0 text-slate-400">lock</span>
                      <span>Registration Closed</span>
                    </button>
                  ) : (
                    <a
                      href={buildFormUrl(selectedPS.id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto px-4 sm:px-5 py-2.5 rounded-xl bg-gradient-btn text-white font-bold text-xs sm:text-sm tracking-wide flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-[#4f46e5]/30 cursor-pointer group text-center border border-white/20 shrink-0"
                    >
                      <span className="material-symbols-outlined text-[17px] shrink-0">how_to_reg</span>
                      <span className="whitespace-nowrap">Register Team ({selectedPS.id})</span>
                      <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform shrink-0">arrow_forward</span>
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Minimal Footer */}
      <footer className="relative z-10 py-5 sm:py-6 border-t border-white/5 text-center text-[11px] sm:text-xs text-[#64748b] space-y-2 px-4">
        <div className="flex items-center justify-center gap-3 sm:gap-4 flex-wrap text-[#94a3b8]">
          {daysLeft.isExpired ? (
            <button
              onClick={handleWhatsAppClick}
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-slate-300 cursor-pointer"
            >
              <WhatsAppIcon className="w-3.5 h-3.5" />
              <span>SIH 2026 WhatsApp Community (Closed)</span>
            </button>
          ) : (
            <a
              href={WHATSAPP_COMMUNITY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#25D366] hover:underline"
            >
              <WhatsAppIcon className="w-3.5 h-3.5" />
              <span>Join SIH 2026 WhatsApp Community</span>
            </a>
          )}
          <span>&bull;</span>
          <button
            onClick={handleCopyLink}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Share Vault
          </button>
        </div>
        <p>SIH Vault &bull; Curated Winning Problem Statements for Smart India Hackathon</p>
      </footer>

      {/* Non-intrusive Floating Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 35, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 25, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 450, damping: 30 }}
            className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-[100] max-w-[94vw] sm:max-w-md px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-2xl glass-modal border border-white/20 bg-[#0d0f18]/95 shadow-[0_15px_40px_rgba(0,0,0,0.7),0_0_25px_rgba(6,182,212,0.25)] flex items-center gap-3 backdrop-blur-2xl pointer-events-none select-none"
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-tr from-[#4f46e5] to-[#06b6d4] flex items-center justify-center shrink-0 shadow-md shadow-indigo-500/30">
              <span className="material-symbols-outlined text-white text-[16px] sm:text-[18px]">
                {toast.icon || 'check_circle'}
              </span>
            </div>
            <div className="min-w-0 pr-2">
              <p className="text-xs sm:text-sm font-semibold text-[#f8fafc] truncate">
                {toast.text}
              </p>
              <p className="text-[9px] sm:text-[10px] font-mono text-[#38bdf8]">
                Action confirmed
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
