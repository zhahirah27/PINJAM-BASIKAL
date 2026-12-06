import { useState } from 'react';
import { STITCH_IMAGES } from '../data/seedData';
import { t } from '../i18n/translations';
import type { Language, UserRole } from '../types';
import { ResilientImage } from './ResilientImage';

interface LoginScreenProps {
  lang: Language;
  onToggleLang: (lang: Language) => void;
  onLogin: (role: UserRole, email?: string) => void;
  availableCount: number;
  stationCount: number;
}

export function LoginScreen({
  lang,
  onToggleLang,
  onLogin,
  availableCount,
  stationCount,
}: LoginScreenProps) {
  const copy = t(lang);
  const [staffEmail, setStaffEmail] = useState('fadzli.ismail@uitm.edu.my');
  const [errorMsg, setErrorMsg] = useState('');

  const handleStaffSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = staffEmail.trim().toLowerCase();
    if (!cleaned || !cleaned.includes('@uitm.edu.my')) {
      setErrorMsg(
        lang === 'ms'
          ? 'Sila masukkan e-mel rasmi staf @uitm.edu.my (contoh: fadzli.ismail@uitm.edu.my).'
          : 'Please enter an official @uitm.edu.my staff email (e.g. fadzli.ismail@uitm.edu.my).'
      );
      return;
    }
    setErrorMsg('');
    onLogin('officer', cleaned);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between bg-gradient-to-br from-light-surface via-light-surface-container-low to-light-primary-container/15">
      {/* Ambient Glassmorphic Backdrop Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-light-primary/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-12 -left-20 w-80 h-80 rounded-full bg-light-secondary-container/35 blur-3xl"
      />

      {/* Top Language & Campus Bar */}
      <header className="relative z-10 w-full max-w-5xl mx-auto px-4 lg:px-8 pt-6 flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-outline-variant/60">
          <span className="material-symbols-outlined text-light-primary text-[18px]">
            location_on
          </span>
          <span className="font-label text-label-sm text-light-on-surface whitespace-nowrap">
            {copy.campus}
          </span>
        </div>

        <div
          className="inline-flex items-center rounded-full bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-outline-variant/60 p-1"
          role="group"
          aria-label="Pilihan Bahasa"
        >
          <button
            type="button"
            onClick={() => onToggleLang('ms')}
            className={`min-h-[32px] px-3 rounded-full transition-colors cursor-pointer ${
              lang === 'ms'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <span className="font-label text-label-sm">BM</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleLang('en')}
            className={`min-h-[32px] px-3 rounded-full transition-colors cursor-pointer ${
              lang === 'en'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <span className="font-label text-label-sm">EN</span>
          </button>
        </div>
      </header>

      {/* Main Content: Single column mobile (Stitch 390px) -> Balanced 2-col desktop */}
      <main className="relative z-10 w-full max-w-[420px] lg:max-w-5xl mx-auto px-4 lg:px-8 my-auto py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        {/* Left Column: Brand + Hero Campus Visual */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left gap-2.5">
            <div className="w-16 h-16 rounded-xl bg-light-primary text-light-on-primary shadow-md flex items-center justify-center border border-light-secondary-container/60">
              <span className="material-symbols-outlined text-[34px]">pedal_bike</span>
            </div>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
              {copy.brand}
            </h1>
            <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
              {copy.tagline}
            </p>
          </div>

          <div className="relative rounded-lg overflow-hidden border border-light-outline-variant/60 shadow-sm">
            <ResilientImage
              src={STITCH_IMAGES.campusHero}
              alt="Laluan basikal kampus UiTM Shah Alam"
              className="w-full h-36 lg:h-64 object-cover"
              fallbackIcon="directions_bike"
            />
            <div className="absolute inset-x-0 bottom-0 px-3.5 py-2.5 bg-light-inverse-surface/80 backdrop-blur-md flex items-center justify-between gap-2">
              <span className="font-label text-label-sm text-light-inverse-on-surface tabular-nums">
                {lang === 'ms'
                  ? `${stationCount} Stesen Aktif · ${availableCount} Unit Basikal`
                  : `${stationCount} Active Stations · ${availableCount} Available Units`}
              </span>
              <span className="font-label text-label-sm text-light-secondary-container">
                {copy.campusHeroTag}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Glass Login Card */}
        <section className="lg:col-span-6 rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-xl border border-light-outline-variant/60 shadow-sm p-5 lg:p-7 flex flex-col gap-4">
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface">
              {copy.loginTitle}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
              {copy.loginSubtitlePrefix}{' '}
              <span className="font-mono text-light-primary">@student.uitm.edu.my</span>{' '}
              {copy.loginSubtitleOr}{' '}
              <span className="font-mono text-light-primary">@uitm.edu.my</span>.
            </p>
          </div>

          {/* Google Sign-In Primary CTA */}
          <button
            type="button"
            onClick={() => onLogin('borrower')}
            className="w-full min-h-[48px] px-4 py-3 rounded-md bg-light-primary text-light-on-primary shadow-md hover:bg-light-primary-container transition-colors cursor-pointer flex items-center justify-center gap-2.5"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              account_circle
            </span>
            <span className="font-label text-label-lg whitespace-nowrap">
              {copy.googleLoginBtn}
            </span>
          </button>

          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-light-outline-variant/60" />
            <span className="font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
              {copy.orStaff}
            </span>
            <span className="h-px flex-1 bg-light-outline-variant/60" />
          </div>

          {/* Staff Email Form */}
          <form onSubmit={handleStaffSubmit} className="flex flex-col gap-3">
            <label className="flex flex-col gap-1.5 w-full">
              <span className="font-label text-label-lg text-light-on-surface">
                {copy.staffEmailLabel}
              </span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined absolute left-3.5 text-light-on-surface-variant text-[20px]"
                >
                  mail
                </span>
                <input
                  type="email"
                  value={staffEmail}
                  onChange={(e) => {
                    setStaffEmail(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="fadzli.ismail@uitm.edu.my"
                  inputMode="email"
                  className="w-full min-h-[44px] pl-11 pr-3.5 py-2.5 rounded-md bg-light-surface-container-lowest/90 border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
                />
              </div>
            </label>

            {errorMsg && (
              <p role="alert" className="font-body text-body-sm text-light-error">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[44px] px-4 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant/60 text-light-primary hover:bg-light-surface-container transition-colors cursor-pointer flex items-center justify-center"
            >
              <span className="font-label text-label-lg whitespace-nowrap">
                {copy.staffLoginBtn}
              </span>
            </button>
          </form>

          {/* PDPA 2010 Consent Notice */}
          <div className="rounded-md bg-light-surface-container-low/70 border border-light-outline-variant/40 p-3 flex items-start gap-2.5">
            <span className="material-symbols-outlined text-light-primary text-[18px] mt-0.5 shrink-0">
              verified_user
            </span>
            <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
              {copy.pdpaNotice}
            </p>
          </div>
        </section>
      </main>

      {/* Operating Hours Footer */}
      <footer className="relative z-10 px-4 pb-6 text-center">
        <p className="font-body text-body-sm text-light-on-surface-variant text-balance">
          {copy.operatingHoursFooter}
        </p>
      </footer>
    </div>
  );
}
