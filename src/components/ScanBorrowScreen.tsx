import { useState } from 'react';
import { t } from '../i18n/translations';
import type { Bicycle, Language, Station } from '../types';

interface ScanBorrowScreenProps {
  lang: Language;
  stations: Station[];
  bicycles: Bicycle[];
  selectedBikeId: string;
  onSelectBikeId: (bikeId: string) => void;
  hasActiveLoan: boolean;
  unpaidFineTotal: number;
  flashlightOn: boolean;
  onConfirmBorrow: (bikeId: string) => void;
}

export function ScanBorrowScreen({
  lang,
  stations,
  bicycles,
  selectedBikeId,
  onSelectBikeId,
  hasActiveLoan,
  unpaidFineTotal,
  flashlightOn,
  onConfirmBorrow,
}: ScanBorrowScreenProps) {
  const copy = t(lang);
  const [agreed, setAgreed] = useState(true);
  const [manualCode, setManualCode] = useState('');
  const [scanError, setScanError] = useState('');

  const borrowableBikes = bicycles.filter(
    (b) => b.status === 'available' || b.status === 'reserved'
  );
  const selectedBike =
    bicycles.find((b) => b.id === selectedBikeId) ?? borrowableBikes[0] ?? bicycles[0];
  const selectedStation = stations.find((s) => s.id === selectedBike?.stationId);

  const isEligible =
    !hasActiveLoan &&
    unpaidFineTotal < 10 &&
    selectedBike &&
    (selectedBike.status === 'available' || selectedBike.status === 'reserved');

  const handleManualScan = (e: React.FormEvent) => {
    e.preventDefault();
    const code = manualCode.trim().toUpperCase();
    if (!code) return;
    const found = bicycles.find((b) => b.code.toUpperCase() === code);
    if (!found) {
      setScanError(
        lang === 'ms'
          ? `Kod basikal "${code}" tidak dijumpai.`
          : `Bicycle code "${code}" not found.`
      );
      return;
    }
    setScanError('');
    onSelectBikeId(found.id);
    setManualCode('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      {/* Left Column: QR Viewfinder + Quick QR Selector */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        <section
          className={`relative rounded-xl overflow-hidden text-light-inverse-on-surface p-5 flex flex-col items-center gap-3 shadow-md transition-colors ${
            flashlightOn ? 'bg-[#4B3F52]' : 'bg-light-inverse-surface'
          }`}
        >
          <div
            className={`w-48 h-48 rounded-lg border-2 flex flex-col items-center justify-center gap-2 transition-colors ${
              flashlightOn
                ? 'border-light-secondary-container bg-light-secondary-container/15'
                : 'border-light-secondary-container bg-light-inverse-surface/60'
            }`}
          >
            <span className="material-symbols-outlined text-[48px] text-light-secondary-container">
              qr_code_2
            </span>
            <span className="font-mono text-mono-md text-light-secondary-container">
              komander://bike/{selectedBike?.code ?? 'KMD-001'}
            </span>
          </div>
          <p className="font-body text-body-sm text-light-inverse-on-surface text-center">
            {selectedBike && selectedStation
              ? copy.qrDetected(
                  selectedBike.model,
                  selectedBike.code,
                  lang === 'ms' ? selectedStation.name : selectedStation.nameEn
                )
              : ''}
          </p>

          {/* Simulated QR switcher + manual code entry */}
          <form onSubmit={handleManualScan} className="w-full flex items-center gap-2 pt-1">
            <input
              type="text"
              value={manualCode}
              onChange={(e) => {
                setManualCode(e.target.value);
                if (scanError) setScanError('');
              }}
              placeholder={lang === 'ms' ? 'Kod QR (cth: KMD-001)' : 'QR Code (e.g. KMD-001)'}
              className="flex-1 min-h-[40px] px-3 py-1.5 rounded-md bg-white/10 border border-white/20 text-white placeholder:text-white/60 font-mono text-body-sm focus:outline-none focus:border-light-secondary-container"
            />
            <button
              type="submit"
              className="min-h-[40px] px-3 py-1.5 rounded-md bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm cursor-pointer whitespace-nowrap"
            >
              {lang === 'ms' ? 'Imbas' : 'Scan'}
            </button>
          </form>
          {scanError && (
            <p className="font-body text-body-sm text-light-error-container">{scanError}</p>
          )}
        </section>

        {/* Available QR Quick Picks */}
        {borrowableBikes.length > 0 && (
          <section className="rounded-lg bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-3.5 flex flex-col gap-2">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {lang === 'ms'
                ? 'Pilih Basikal Tersedia untuk Simulasi Imbasan:'
                : 'Select Available Bicycle for Scan Simulation:'}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {borrowableBikes.slice(0, 6).map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onSelectBikeId(b.id)}
                  className={`min-h-[34px] px-2.5 py-1 rounded-md font-mono text-label-sm transition-colors cursor-pointer ${
                    selectedBike?.id === b.id
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low border border-light-outline-variant/60 text-light-on-surface hover:bg-light-surface-container'
                  }`}
                >
                  {b.code}
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Right Column: Eligibility Checks + Loan Rules & Confirm */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        {/* Pre-borrow Eligibility Checks */}
        <section className="rounded-lg bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-4 flex flex-col gap-2.5">
          <h2 className="font-body text-title-md text-light-on-surface">
            {copy.eligibilityTitle}
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-2 rounded-md bg-status-available-bg/70 px-2.5 py-2 text-status-available">
              <span className="material-symbols-outlined text-[18px]">check_circle</span>
              <span className="font-label text-label-sm">{copy.checkAccount}</span>
            </div>
            <div
              className={`flex items-center gap-2 rounded-md px-2.5 py-2 ${
                unpaidFineTotal >= 10
                  ? 'bg-status-repair-bg/70 text-status-repair'
                  : 'bg-status-available-bg/70 text-status-available'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">
                {unpaidFineTotal >= 10 ? 'cancel' : 'check_circle'}
              </span>
              <span className="font-label text-label-sm tabular-nums">
                {copy.checkFines(unpaidFineTotal.toFixed(2))}
              </span>
            </div>
            <div
              className={`flex items-center gap-2 rounded-md px-2.5 py-2 ${
                hasActiveLoan
                  ? 'bg-status-repair-bg/70 text-status-repair'
                  : 'bg-status-available-bg/70 text-status-available'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">
                {hasActiveLoan ? 'error' : 'check_circle'}
              </span>
              <span className="font-label text-label-sm">
                {hasActiveLoan ? copy.checkHasActiveLoan : copy.checkNoActiveLoan}
              </span>
            </div>
            <div className="flex items-center gap-2 rounded-md bg-status-available-bg/70 px-2.5 py-2 text-status-available">
              <span className="material-symbols-outlined text-[18px]">check_circle</span>
              <span className="font-label text-label-sm">{copy.checkHours}</span>
            </div>
          </div>
        </section>

        {/* Loan Rules + Mandatory Helmet Reminder */}
        <section className="rounded-lg bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-body text-title-md text-light-on-surface">
              {copy.loanSummaryTitle}
            </h2>
            <span className="font-mono text-mono-md text-light-primary">{copy.max4Hours}</span>
          </div>
          <div className="flex flex-col gap-1.5 text-light-on-surface-variant">
            <p className="font-body text-body-sm">{copy.ruleGrace}</p>
            <p className="font-body text-body-sm">{copy.ruleFine}</p>
            <p className="font-body text-body-sm">{copy.ruleReturn}</p>
          </div>
          <div className="rounded-md bg-light-secondary-container/70 border border-light-secondary/30 p-3 flex items-start gap-2.5">
            <span className="material-symbols-outlined text-light-on-secondary-container text-[20px] shrink-0">
              sports_motorsports
            </span>
            <p className="font-label text-label-lg text-light-on-secondary-container">
              {copy.helmetMandatory}
            </p>
          </div>

          <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 rounded-sm border-light-outline text-light-primary focus:ring-light-primary"
            />
            <span className="font-body text-body-sm text-light-on-surface">
              {copy.agreeTerms}
            </span>
          </label>

          <button
            type="button"
            disabled={!isEligible || !agreed || !selectedBike}
            onClick={() => selectedBike && onConfirmBorrow(selectedBike.id)}
            className="w-full min-h-[48px] px-4 py-3 rounded-md bg-light-primary text-light-on-primary shadow-md hover:bg-light-primary-container disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              lock_open
            </span>
            <span className="font-label text-label-lg">
              {copy.confirmLoanBtn(selectedBike?.code ?? 'KMD-001')}
            </span>
          </button>
        </section>
      </div>
    </div>
  );
}
