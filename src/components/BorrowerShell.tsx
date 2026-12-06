import { useState, type ReactNode } from 'react';
import { t } from '../i18n/translations';
import type { AppNotification, BorrowerScreen, Language } from '../types';

interface BorrowerShellProps {
  lang: Language;
  onToggleLang: () => void;
  activeScreen: BorrowerScreen;
  onNavigate: (screen: BorrowerScreen) => void;
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  headerTitle?: string;
  headerSubtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  headerRightBadge?: ReactNode;
  showFloatingAI?: boolean;
  onOpenAI?: () => void;
  children: ReactNode;
}

export function BorrowerShell({
  lang,
  onToggleLang,
  activeScreen,
  onNavigate,
  notifications,
  onMarkAllRead,
  headerTitle,
  headerSubtitle,
  showBack = false,
  onBack,
  headerRightBadge,
  showFloatingAI = false,
  onOpenAI,
  children,
}: BorrowerShellProps) {
  const copy = t(lang);
  const [notifOpen, setNotifOpen] = useState(false);
  const unreadCount = notifications.filter((n) => n.unread).length;

  const navItems: Array<{
    id: BorrowerScreen;
    label: string;
    icon: string;
  }> = [
    { id: 'home', label: copy.navHome, icon: 'home' },
    { id: 'scan', label: copy.navScan, icon: 'qr_code_scanner' },
    { id: 'loan', label: copy.navLoan, icon: 'pedal_bike' },
    { id: 'fines', label: copy.navFines, icon: 'receipt_long' },
    { id: 'profile', label: copy.navProfile, icon: 'person' },
  ];

  const isNavActive = (itemId: BorrowerScreen) => {
    if (itemId === 'home' && activeScreen === 'station') return true;
    if (itemId === 'loan' && activeScreen === 'report') return true;
    return activeScreen === itemId;
  };

  return (
    <div className="relative min-h-screen w-full pb-24 lg:pb-12 bg-gradient-to-b from-light-surface via-light-surface-container-low to-light-primary-container/10">
      {/* Ambient Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 right-0 w-64 h-64 rounded-full bg-light-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-20 left-0 w-64 h-64 rounded-full bg-light-secondary-container/30 blur-3xl"
      />

      {/* Sticky Glass Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest/85 backdrop-blur-xl border-b border-light-outline-variant/50">
        <div className="max-w-5xl mx-auto px-4 lg:px-8 py-3 flex items-center justify-between gap-4">
          {/* Left Zone: Back or Brand */}
          <div className="flex items-center gap-2.5 min-w-0">
            {showBack && onBack ? (
              <button
                type="button"
                onClick={onBack}
                aria-label={lang === 'ms' ? 'Kembali' : 'Back'}
                className="w-10 h-10 rounded-full bg-light-surface-container-low border border-light-outline-variant/60 flex items-center justify-center text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-[20px]">arrow_back</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="w-9 h-9 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0 cursor-pointer"
                aria-label={copy.brand}
              >
                <span className="material-symbols-outlined text-[20px]">pedal_bike</span>
              </button>
            )}
            <div className="min-w-0">
              <p className="font-body text-title-md text-light-on-surface leading-tight truncate">
                {headerTitle ?? copy.brand}
              </p>
              <p className="font-label text-label-sm text-light-on-surface-variant truncate">
                {headerSubtitle ?? copy.campus}
              </p>
            </div>
          </div>

          {/* Center Zone: Desktop Navigation Links */}
          <nav
            aria-label="Navigasi Desktop Peminjam"
            className="hidden lg:flex items-center gap-6 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                    active
                      ? 'border-light-primary text-light-primary font-semibold'
                      : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Zone: Custom badge or Language + Notifications */}
          <div className="flex items-center gap-2 shrink-0 relative">
            {headerRightBadge ? (
              headerRightBadge
            ) : (
              <>
                <button
                  type="button"
                  onClick={onToggleLang}
                  className="min-h-[36px] px-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant/60 text-light-primary hover:bg-light-surface-container transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span className="font-label text-label-sm">
                    {lang === 'ms' ? 'BM / EN' : 'EN / BM'}
                  </span>
                </button>
                <button
                  type="button"
                  aria-label="Notifikasi"
                  onClick={() => {
                    const next = !notifOpen;
                    setNotifOpen(next);
                    if (next && unreadCount > 0) {
                      onMarkAllRead();
                    }
                  }}
                  className="relative w-10 h-10 rounded-full bg-light-surface-container-low border border-light-outline-variant/60 flex items-center justify-center text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">notifications</span>
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-light-error text-light-on-error flex items-center justify-center">
                      <span className="font-label text-label-sm tabular-nums">{unreadCount}</span>
                    </span>
                  )}
                </button>
              </>
            )}

            {/* Notifications Popover */}
            {notifOpen && (
              <div className="absolute right-0 top-12 w-80 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/80 shadow-lg p-3.5 z-50 flex flex-col gap-2.5">
                <div className="flex items-center justify-between border-b border-light-outline-variant/40 pb-2">
                  <span className="font-title text-title-md text-light-on-surface">
                    {lang === 'ms' ? 'Notifikasi Kampus' : 'Campus Notifications'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                    aria-label="Tutup"
                  >
                    <span className="material-symbols-outlined text-[18px]">close</span>
                  </button>
                </div>
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-md bg-light-surface-container-low/80 p-2.5 flex flex-col gap-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-sm text-light-primary">
                        {lang === 'ms' ? n.titleMs : n.titleEn}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        {n.time}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {lang === 'ms' ? n.bodyMs : n.bodyEn}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="relative z-10 w-full max-w-[430px] lg:max-w-5xl mx-auto px-4 lg:px-8 pt-4 lg:pt-6">
        {children}
      </main>

      {/* Floating Gemini AI Assistant Button */}
      {showFloatingAI && onOpenAI && (
        <button
          type="button"
          onClick={onOpenAI}
          aria-label={copy.aiTitle}
          className="fixed bottom-24 lg:bottom-8 right-4 lg:right-8 z-30 w-12 h-12 rounded-full bg-light-primary text-light-on-primary shadow-lg border border-light-secondary-container/70 flex items-center justify-center hover:bg-light-primary-container transition-transform active:scale-95 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[22px]">smart_toy</span>
        </button>
      )}

      {/* Mobile Bottom Navigation (Hidden on desktop lg+) */}
      <nav
        aria-label="Navigasi Utama Peminjam"
        className="lg:hidden fixed bottom-0 inset-x-0 max-w-[430px] mx-auto z-40 px-2 py-2 bg-light-surface-container-lowest/90 backdrop-blur-xl border-t border-light-outline-variant/60 grid grid-cols-5 gap-1"
      >
        {navItems.map((item) => {
          const active = isNavActive(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-md transition-colors cursor-pointer ${
                active
                  ? 'bg-light-primary/10 text-light-primary'
                  : 'text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              <span
                className="material-symbols-outlined text-[20px]"
                style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
              >
                {item.icon}
              </span>
              <span className="font-label text-label-sm whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
