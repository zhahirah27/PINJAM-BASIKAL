import { STITCH_IMAGES } from '../data/seedData';
import type { FineRecord, Language } from '../types';
import { ResilientImage } from './ResilientImage';

interface BorrowerFinesProps {
  lang: Language;
  fines: FineRecord[];
  unpaidTotal: number;
}

export function BorrowerFinesScreen({ lang, fines, unpaidTotal }: BorrowerFinesProps) {
  return (
    <div className="flex flex-col gap-4">
      <section className="rounded-lg bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-5 flex items-center justify-between gap-4">
        <div>
          <p className="font-label text-label-sm text-light-on-surface-variant">
            {lang === 'ms' ? 'Baki Denda Semasa' : 'Current Unpaid Fines'}
          </p>
          <p className="font-display text-display-lg text-light-primary tabular-nums">
            RM {unpaidTotal.toFixed(2)}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
            {lang === 'ms'
              ? 'Had sekatan automatik: RM 10.00 atau 3 kesalahan lewat.'
              : 'Auto-block threshold: RM 10.00 or 3 late return offenses.'}
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full shrink-0 ${
            unpaidTotal >= 10
              ? 'bg-status-repair-bg text-status-repair'
              : 'bg-status-available-bg text-status-available'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              unpaidTotal >= 10 ? 'bg-status-repair' : 'bg-status-available'
            }`}
          />
          <span className="font-label text-label-sm">
            {unpaidTotal >= 10
              ? lang === 'ms'
                ? 'Disekat'
                : 'Blocked'
              : lang === 'ms'
              ? 'Akaun Bersih'
              : 'Account Clear'}
          </span>
        </span>
      </section>

      <section className="rounded-lg bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-4 flex flex-col gap-3">
        <h2 className="font-title text-title-md text-light-on-surface">
          {lang === 'ms' ? 'Kadar Denda Rasmi Kampus' : 'Official Campus Fine Rates'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="rounded-md bg-light-surface-container-low p-3">
            <p className="font-label text-label-lg text-light-on-surface">
              {lang === 'ms' ? 'Lewat Pulang' : 'Late Return'}
            </p>
            <p className="font-mono text-mono-md text-light-primary tabular-nums mt-0.5">
              RM 1.00 / {lang === 'ms' ? 'jam' : 'hr'}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
              {lang === 'ms'
                ? 'Selepas tempoh tangguh 15 minit (had RM 20.00).'
                : 'After 15-min grace period (capped at RM 20.00).'}
            </p>
          </div>
          <div className="rounded-md bg-light-surface-container-low p-3">
            <p className="font-label text-label-lg text-light-on-surface">
              {lang === 'ms' ? 'Kerosakan Cuai' : 'Negligent Damage'}
            </p>
            <p className="font-mono text-mono-md text-light-primary tabular-nums mt-0.5">
              RM 12.00 – RM 50.00
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
              {lang === 'ms'
                ? 'Berdasarkan semakan 7 perkara pegawai Komander.'
                : 'Assessed via officer 7-item return inspection.'}
            </p>
          </div>
          <div className="rounded-md bg-light-surface-container-low p-3">
            <p className="font-label text-label-lg text-light-on-surface">
              {lang === 'ms' ? 'Kehilangan Unit' : 'Lost Bicycle'}
            </p>
            <p className="font-mono text-mono-md text-status-repair tabular-nums mt-0.5">
              RM 800.00
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
              {lang === 'ms'
                ? 'Akaun digantung sehingga laporan selesai.'
                : 'Account suspended until case resolution.'}
            </p>
          </div>
        </div>
      </section>

      {fines.length > 0 && (
        <section className="rounded-lg bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-4 flex flex-col gap-2">
          <h2 className="font-title text-title-md text-light-on-surface">
            {lang === 'ms' ? 'Rekod Denda Saya' : 'My Fine Records'}
          </h2>
          {fines.map((f) => (
            <div
              key={f.id}
              className="flex items-center justify-between py-2 border-b last:border-b-0 border-light-outline-variant/40"
            >
              <div>
                <p className="font-body text-body-md text-light-on-surface">
                  {lang === 'ms' ? f.typeLabel : f.typeLabelEn}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {lang === 'ms' ? f.accountNote : f.accountNoteEn}
                </p>
              </div>
              <span className="font-mono text-mono-md text-light-primary tabular-nums">
                RM {f.amountRm.toFixed(2)}
              </span>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}

interface BorrowerProfileProps {
  lang: Language;
  onToggleLang: () => void;
  onSwitchToOfficer: () => void;
  onLogout: () => void;
}

export function BorrowerProfileScreen({
  lang,
  onToggleLang,
  onSwitchToOfficer,
  onLogout,
}: BorrowerProfileProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <section className="lg:col-span-6 rounded-lg bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-5 flex flex-col gap-4">
        <div className="flex items-center gap-3.5">
          <ResilientImage
            src={STITCH_IMAGES.avatarStudent}
            alt="Aiman Hakim bin Roslan"
            className="w-14 h-14 rounded-full object-cover border border-light-primary/30 shrink-0"
            fallbackIcon="person"
          />
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface">
              Aiman Hakim bin Roslan
            </h2>
            <p className="font-mono text-body-sm text-light-primary">
              2023456781@student.uitm.edu.my
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {lang === 'ms'
                ? 'Pelajar · Kampus Shah Alam · Had 4 Jam'
                : 'Student · Shah Alam Campus · 4-Hour Limit'}
            </p>
          </div>
        </div>

        <div className="rounded-md bg-light-surface-container-low/80 border border-light-outline-variant/40 p-3 flex items-start gap-2.5">
          <span className="material-symbols-outlined text-light-primary text-[18px] mt-0.5 shrink-0">
            verified_user
          </span>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            {lang === 'ms'
              ? 'Rekod dilindungi di bawah Akta Perlindungan Data Peribadi (PDPA 2010).'
              : 'Records are protected under the Personal Data Protection Act (PDPA 2010).'}
          </p>
        </div>
      </section>

      <section className="lg:col-span-6 rounded-lg bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-5 flex flex-col gap-3 justify-between">
        <div className="flex flex-col gap-2">
          <h3 className="font-title text-title-md text-light-on-surface">
            {lang === 'ms' ? 'Tetapan & Akses Peranan' : 'Settings & Role Access'}
          </h3>
          <button
            type="button"
            onClick={onToggleLang}
            className="min-h-[44px] px-4 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant/60 text-light-on-surface flex items-center justify-between cursor-pointer hover:bg-light-surface-container transition"
          >
            <span className="font-label text-label-lg">
              {lang === 'ms' ? 'Bahasa Antaramuka' : 'Interface Language'}
            </span>
            <span className="font-mono text-mono-md text-light-primary">
              {lang === 'ms' ? 'Bahasa Melayu (BM)' : 'English (EN)'}
            </span>
          </button>

          <button
            type="button"
            onClick={onSwitchToOfficer}
            className="min-h-[44px] px-4 py-2 rounded-md bg-light-primary/10 border border-light-primary/30 text-light-primary flex items-center justify-between cursor-pointer hover:bg-light-primary/15 transition"
          >
            <span className="font-label text-label-lg">
              {lang === 'ms'
                ? 'Buka Portal Pegawai Komander'
                : 'Open Commander Officer Portal'}
            </span>
            <span className="material-symbols-outlined text-[20px]">admin_panel_settings</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="min-h-[44px] px-4 py-2 rounded-md bg-status-repair-bg text-status-repair font-label text-label-lg cursor-pointer hover:brightness-95 transition flex items-center justify-center gap-2"
        >
          <span className="material-symbols-outlined text-[20px]">logout</span>
          <span>{lang === 'ms' ? 'Log Keluar' : 'Sign Out'}</span>
        </button>
      </section>
    </div>
  );
}
