import { useState } from 'react';
import { t } from '../i18n/translations';
import type { Bicycle, BikeCategory, Language, Station } from '../types';
import { ResilientImage } from './ResilientImage';

interface StationDetailScreenProps {
  lang: Language;
  station: Station;
  bicycles: Bicycle[];
  hasActiveLoan: boolean;
  onReserveBike: (bikeId: string) => void;
  onCancelReservation: (bikeId: string) => void;
  onBorrowBike: (bikeId: string) => void;
}

export function StationDetailScreen({
  lang,
  station,
  bicycles,
  hasActiveLoan,
  onReserveBike,
  onCancelReservation,
  onBorrowBike,
}: StationDetailScreenProps) {
  const copy = t(lang);
  const [filter, setFilter] = useState<'ALL' | BikeCategory>('ALL');

  const stationBikes = bicycles.filter((b) => b.stationId === station.id);
  const availableBikes = stationBikes.filter((b) => b.status === 'available');
  const filteredBikes =
    filter === 'ALL'
      ? stationBikes
      : stationBikes.filter((b) => b.category === filter);

  const filterOptions: Array<{ key: 'ALL' | BikeCategory; label: string }> = [
    { key: 'ALL', label: `${copy.filterAll} (${availableBikes.length})` },
    { key: 'City', label: 'City' },
    { key: 'Mountain', label: 'Mountain' },
    { key: 'Foldable', label: 'Foldable' },
  ];

  const getStatusBadge = (bike: Bicycle) => {
    switch (bike.status) {
      case 'available':
        return {
          bg: 'bg-status-available-bg text-status-available',
          dot: 'bg-status-available',
          label: copy.statusAvailable,
        };
      case 'reserved':
        return {
          bg: 'bg-status-reserved-bg text-status-reserved',
          dot: 'bg-status-reserved',
          label: copy.statusReserved,
        };
      case 'on_loan':
        return {
          bg: 'bg-status-on-loan-bg text-status-on-loan',
          dot: 'bg-status-on-loan',
          label: copy.statusOnLoan,
        };
      case 'inspection':
        return {
          bg: 'bg-status-inspection-bg text-status-inspection',
          dot: 'bg-status-inspection',
          label: copy.statusInspection,
        };
      default:
        return {
          bg: 'bg-status-repair-bg text-status-repair',
          dot: 'bg-status-repair',
          label: copy.statusRepair,
        };
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Station Info Glass Card */}
      <section className="rounded-lg bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-4 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-label-lg text-light-on-surface">
            {copy.stationInfo}
          </span>
          <span className="font-mono text-mono-md text-light-primary tabular-nums">
            {station.coords}
          </span>
        </div>
        <p className="font-body text-body-sm text-light-on-surface-variant">
          {lang === 'ms' ? station.hoursFull : station.hoursFullEn}
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <span className="font-label text-label-sm px-2.5 py-1 rounded-full bg-light-surface-container text-light-on-surface-variant">
            {copy.capacityLabel(station.capacity)}
          </span>
          <span className="font-label text-label-sm px-2.5 py-1 rounded-full bg-light-surface-container text-light-on-surface-variant">
            {copy.reserveRuleLabel}
          </span>
        </div>
      </section>

      {/* Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {filterOptions.map((opt) => {
          const active = filter === opt.key;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => setFilter(opt.key)}
              className={`min-h-[36px] px-3.5 rounded-full shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest/75 border border-light-outline-variant/60 text-light-on-surface hover:bg-light-surface-container'
              }`}
            >
              <span className="font-label text-label-sm whitespace-nowrap">{opt.label}</span>
            </button>
          );
        })}
      </div>

      {/* Bicycle Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filteredBikes.map((bike) => {
          const badge = getStatusBadge(bike);
          const isInteractive = bike.status === 'available' || bike.status === 'reserved';

          return (
            <article
              key={bike.id}
              className="rounded-lg bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <ResilientImage
                  src={bike.imageUrl}
                  alt={`${bike.model} ${bike.code}`}
                  className={`w-20 h-16 rounded-md object-cover border border-light-outline-variant/40 shrink-0 ${
                    isInteractive ? '' : 'opacity-80'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-md text-light-primary">
                      {bike.code}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full shrink-0 ${badge.bg}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                      <span className="font-label text-label-sm whitespace-nowrap">
                        {badge.label}
                      </span>
                    </span>
                  </div>
                  <h2 className="font-body text-title-md text-light-on-surface truncate">
                    {bike.model}
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                    {bike.status === 'on_loan' && bike.expectedReturn
                      ? `${lang === 'ms' ? 'Dijangka pulang' : 'Expected return'}: ${bike.expectedReturn}`
                      : `${bike.category} · ${lang === 'ms' ? bike.color : bike.colorEn} · ${
                          lang === 'ms' ? bike.conditionNote : bike.conditionNoteEn
                        }`}
                  </p>
                </div>
              </div>

              {isInteractive && (
                <footer className="flex items-center gap-2 pt-2 border-t border-light-outline-variant/40">
                  {bike.status === 'reserved' ? (
                    <button
                      type="button"
                      onClick={() => onCancelReservation(bike.id)}
                      className="flex-1 min-h-[44px] px-3 py-2 rounded-md bg-status-reserved-bg border border-status-reserved/30 text-status-reserved hover:brightness-95 transition cursor-pointer whitespace-nowrap"
                    >
                      <span className="font-label text-label-lg">{copy.cancelReserveBtn}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onReserveBike(bike.id)}
                      className="flex-1 min-h-[44px] px-3 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant/60 text-light-primary hover:bg-light-surface-container transition cursor-pointer whitespace-nowrap"
                    >
                      <span className="font-label text-label-lg">{copy.reserve30Btn}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={hasActiveLoan}
                    onClick={() => onBorrowBike(bike.id)}
                    className="flex-1 min-h-[44px] px-3 py-2 rounded-md bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer whitespace-nowrap"
                  >
                    <span className="font-label text-label-lg">{copy.borrowDirectBtn}</span>
                  </button>
                </footer>
              )}
            </article>
          );
        })}

        {filteredBikes.length === 0 && (
          <div className="col-span-full rounded-lg bg-light-surface-container-lowest/75 border border-light-outline-variant/60 p-6 text-center">
            <p className="font-body text-body-md text-light-on-surface-variant">
              {lang === 'ms'
                ? 'Tiada basikal dalam kategori ini di stesen ini.'
                : 'No bicycles in this category at this station.'}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
