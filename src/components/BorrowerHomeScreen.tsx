import { STITCH_IMAGES } from '../data/seedData';
import { t } from '../i18n/translations';
import type { ActiveLoan, Bicycle, Language, Station } from '../types';
import { ResilientImage } from './ResilientImage';

interface BorrowerHomeScreenProps {
  lang: Language;
  stations: Station[];
  bicycles: Bicycle[];
  activeLoan: ActiveLoan | null;
  unpaidFineTotal: number;
  onSelectStation: (stationId: string) => void;
  onOpenScan: () => void;
  onOpenLoan: () => void;
}

export function BorrowerHomeScreen({
  lang,
  stations,
  bicycles,
  activeLoan,
  unpaidFineTotal,
  onSelectStation,
  onOpenScan,
  onOpenLoan,
}: BorrowerHomeScreenProps) {
  const copy = t(lang);
  const totalAvailable = bicycles.filter((b) => b.status === 'available').length;
  const isBlocked = unpaidFineTotal >= 10;

  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      {/* Top Row: Greeting + Announcement + Hero CTA */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-6 flex flex-col gap-4 justify-between">
          {/* Borrower Greeting + Eligibility Pill */}
          <section className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <ResilientImage
                src={STITCH_IMAGES.avatarStudent}
                alt="Aiman Hakim bin Roslan"
                className="w-11 h-11 rounded-full object-cover border border-light-primary/30 shrink-0"
                fallbackIcon="person"
              />
              <div className="min-w-0">
                <h1 className="font-title text-title-lg text-light-on-surface truncate">
                  {copy.greeting}
                </h1>
                <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                  {copy.borrowerMeta}
                </p>
              </div>
            </div>

            {isBlocked ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-status-repair-bg text-status-repair shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-status-repair" />
                <span className="font-label text-label-sm whitespace-nowrap">
                  {copy.blockedBadge}
                </span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-status-available-bg text-status-available shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-status-available" />
                <span className="font-label text-label-sm whitespace-nowrap">
                  {copy.eligibleBadge}
                </span>
              </span>
            )}
          </section>

          {/* Announcement Banner */}
          <section className="rounded-lg bg-light-secondary-container/70 backdrop-blur-md border border-light-secondary/30 px-3.5 py-2.5 flex items-center gap-2.5">
            <span className="material-symbols-outlined text-light-on-secondary-container text-[20px] shrink-0">
              sports_motorsports
            </span>
            <p className="font-label text-label-lg text-light-on-secondary-container">
              {copy.helmetBanner}
            </p>
          </section>
        </div>

        {/* Quick Scan Hero Card (or Active Loan Banner if borrowing) */}
        <section className="lg:col-span-6 rounded-lg bg-light-primary text-light-on-primary p-4 lg:p-5 shadow-md flex items-center justify-between gap-3">
          {activeLoan ? (
            <>
              <div className="flex flex-col gap-1 min-w-0">
                <p className="font-label text-label-sm text-light-secondary-container">
                  {lang === 'ms' ? 'Pinjaman Aktif Sedang Berjalan' : 'Active Loan In Progress'} ·{' '}
                  <span className="font-mono">{activeLoan.id}</span>
                </p>
                <h2 className="font-title text-title-lg text-light-on-primary truncate">
                  {activeLoan.bikeModel} ({activeLoan.bikeCode})
                </h2>
                <p className="font-body text-body-sm text-light-on-primary-container">
                  {lang === 'ms' ? 'Pulang sebelum' : 'Return before'} {activeLoan.dueTimeLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenLoan}
                className="min-h-[48px] px-4 py-2.5 rounded-md bg-light-secondary-container text-light-on-secondary-container shadow-sm flex items-center gap-1.5 shrink-0 hover:brightness-95 transition cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  pedal_bike
                </span>
                <span className="font-label text-label-lg">
                  {lang === 'ms' ? 'Lihat' : 'View'}
                </span>
              </button>
            </>
          ) : (
            <>
              <div className="flex flex-col gap-1 min-w-0">
                <p className="font-label text-label-sm text-light-secondary-container">
                  {copy.quickScanKicker}
                </p>
                <h2 className="font-title text-title-lg text-light-on-primary">
                  {copy.quickScanTitle}
                </h2>
                <p className="font-body text-body-sm text-light-on-primary-container tabular-nums">
                  {copy.quickScanSub(totalAvailable)}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenScan}
                className="min-h-[48px] min-w-[48px] px-4 py-2.5 rounded-md bg-light-secondary-container text-light-on-secondary-container shadow-sm flex items-center gap-1.5 shrink-0 hover:brightness-95 transition cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  qr_code_scanner
                </span>
                <span className="font-label text-label-lg">{copy.scanBtn}</span>
              </button>
            </>
          )}
        </section>
      </div>

      {/* Real-Time Stations Section */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            {copy.campusStations}
          </h2>
          <span className="font-body text-body-sm text-light-primary font-semibold">
            {copy.realtimeBadge}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 lg:gap-4">
          {stations.map((station) => {
            const avail = bicycles.filter(
              (b) => b.stationId === station.id && b.status === 'available'
            ).length;
            const isLow = avail <= 2;
            const badgeBg = isLow ? 'bg-status-reserved-bg text-status-reserved' : 'bg-status-available-bg text-status-available';
            const dotColor = isLow ? 'bg-status-reserved' : 'bg-status-available';

            return (
              <button
                key={station.id}
                type="button"
                onClick={() => onSelectStation(station.id)}
                className="text-left rounded-lg bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-4 flex flex-col gap-2.5 hover:bg-light-surface-container-lowest transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2 w-full">
                  <div className="min-w-0">
                    <h3 className="font-body text-title-md text-light-on-surface">
                      {lang === 'ms' ? station.name : station.nameEn}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {lang === 'ms' ? station.location : station.locationEn}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full shrink-0 ${badgeBg}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                    <span className="font-label text-label-sm tabular-nums whitespace-nowrap">
                      {avail} / {station.capacity}
                    </span>
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant/40 w-full">
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {lang === 'ms' ? station.hoursShort : station.hoursShortEn}
                  </span>
                  <span className="font-label text-label-sm text-light-primary inline-flex items-center gap-0.5 whitespace-nowrap">
                    {copy.viewBikes}
                    <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
