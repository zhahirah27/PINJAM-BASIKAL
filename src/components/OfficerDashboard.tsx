import { useState } from 'react';
import { STITCH_IMAGES } from '../data/seedData';
import type {
  ActiveLoan,
  Bicycle,
  DamageReport,
  FineRecord,
  Language,
  OfficerSection,
  Station,
} from '../types';
import { ResilientImage } from './ResilientImage';

interface OfficerDashboardProps {
  lang: Language;
  onToggleLang: () => void;
  stations: Station[];
  bicycles: Bicycle[];
  fines: FineRecord[];
  damageReports: DamageReport[];
  activeLoan: ActiveLoan | null;
  onApproveInspection: (bikeId: string) => void;
  onRejectInspection: (bikeId: string, notes: string) => void;
  onMarkFinePaid: (fineId: string) => void;
  onCounterIssueLoan: (bikeId: string, studentName: string, studentId: string) => void;
  onResolveDamageReport: (reportId: string, severityOverride?: DamageReport['severity']) => void;
  onSwitchToBorrower: () => void;
  onLogout: () => void;
}

const CHECKLIST_ITEMS = [
  { id: 'frame', labelMs: 'Rangka (Frame)', labelEn: 'Frame' },
  { id: 'brakes', labelMs: 'Brek (Brakes)', labelEn: 'Brakes' },
  { id: 'tyres', labelMs: 'Tayar (Tyres)', labelEn: 'Tyres' },
  { id: 'chain', labelMs: 'Rantai (Chain)', labelEn: 'Chain' },
  { id: 'lights', labelMs: 'Lampu (Lights)', labelEn: 'Lights' },
  { id: 'bell', labelMs: 'Loceng (Bell)', labelEn: 'Bell' },
  { id: 'basket', labelMs: 'Bakul (Basket)', labelEn: 'Basket' },
];

export function OfficerDashboard({
  lang,
  onToggleLang,
  stations,
  bicycles,
  fines,
  damageReports,
  activeLoan,
  onApproveInspection,
  onRejectInspection,
  onMarkFinePaid,
  onCounterIssueLoan,
  onResolveDamageReport,
  onSwitchToBorrower,
  onLogout,
}: OfficerDashboardProps) {
  const [section, setSection] = useState<OfficerSection>('dashboard');
  const [checks, setChecks] = useState<Record<string, boolean>>({
    frame: true,
    brakes: true,
    tyres: true,
    chain: true,
    lights: true,
    bell: true,
    basket: true,
  });
  const [fineFilter, setFineFilter] = useState<'all' | 'unpaid' | 'paid'>('all');
  const [contactModalFine, setContactModalFine] = useState<FineRecord | null>(null);
  const [counterModalOpen, setCounterModalOpen] = useState(false);
  const [counterStudentName, setCounterStudentName] = useState('Muhammad Danial bin Azizi');
  const [counterStudentId, setCounterStudentId] = useState('2024112233');
  const [counterBikeId, setCounterBikeId] = useState(
    bicycles.find((b) => b.status === 'available')?.id ?? 'bike_001'
  );
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3500);
  };

  // KPI computations (matching Screen 7 seed baseline dynamically)
  const pusatAvailCount = bicycles.filter(
    (b) => b.stationId === 'st_pusat' && b.status === 'available'
  ).length;
  const totalFleetAvailable = bicycles.filter((b) => b.status === 'available').length;
  const fleetPercent = Math.round((totalFleetAvailable / Math.max(1, bicycles.length)) * 100);
  const onLoanBikes = bicycles.filter((b) => b.status === 'on_loan');
  const inspectionBikes = bicycles.filter((b) => b.status === 'inspection');
  const unpaidFines = fines.filter((f) => f.status === 'unpaid');
  const unpaidTotal = unpaidFines.reduce((sum, f) => sum + f.amountRm, 0);
  const openDamageCount = damageReports.filter((r) => r.status === 'open').length;

  const activeInspectionBike = inspectionBikes[0] ?? null;

  const handleExportCsv = () => {
    const rows = [
      ['ID', 'Peminjam', 'No Pelajar', 'Jenis', 'Jumlah (RM)', 'Status', 'Resit'],
      ...fines.map((f) => [
        f.id,
        f.borrowerName,
        f.studentId,
        f.typeLabel,
        f.amountRm.toFixed(2),
        f.status,
        f.receiptNo ?? '-',
      ]),
    ];
    const csv = rows.map((r) => r.map((cell) => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'komanderbasikal-denda-uitm.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast(
      lang === 'ms'
        ? 'Fail CSV rekod denda berjaya dieksport.'
        : 'Fine records CSV exported successfully.'
    );
  };

  const handleCounterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!counterBikeId || !counterStudentId.trim() || !counterStudentName.trim()) return;
    onCounterIssueLoan(counterBikeId, counterStudentName.trim(), counterStudentId.trim());
    setCounterModalOpen(false);
    showToast(
      lang === 'ms'
        ? `Pinjaman kaunter dikeluarkan kepada ${counterStudentName}.`
        : `Counter loan issued to ${counterStudentName}.`
    );
  };

  const navItems: Array<{
    id: OfficerSection;
    labelMs: string;
    labelEn: string;
    icon: string;
    badge?: number;
  }> = [
    { id: 'dashboard', labelMs: 'Dashboard Stesen', labelEn: 'Station Dashboard', icon: 'dashboard' },
    { id: 'counter', labelMs: 'Kaunter Pinjam', labelEn: 'Counter Loan', icon: 'qr_code_scanner' },
    {
      id: 'inspection',
      labelMs: 'Semakan Pulangan',
      labelEn: 'Return Inspection',
      icon: 'fact_check',
      badge: inspectionBikes.length,
    },
    { id: 'overdue', labelMs: 'Senarai Lewat', labelEn: 'Active & Overdue', icon: 'schedule' },
    { id: 'fines', labelMs: 'Kutipan Denda', labelEn: 'Fine Collection', icon: 'payments' },
    {
      id: 'maintenance',
      labelMs: 'Penyelenggaraan',
      labelEn: 'Maintenance',
      icon: 'build',
      badge: openDamageCount,
    },
  ];

  const renderInspectionCard = (bike: Bicycle) => (
    <section className="rounded-lg bg-light-surface-container-lowest/75 backdrop-blur-xl border border-light-outline-variant/60 shadow-sm p-5 flex flex-col gap-4">
      <header className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-title text-title-lg text-light-on-surface">
            {lang === 'ms' ? 'Semakan Pulangan' : 'Return Inspection'} ({bike.code})
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            {bike.borrowerName ?? 'Peminjam Kampus'} ({bike.borrowerId ?? '2023765432'}) ·{' '}
            {bike.model}
          </p>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-status-inspection-bg text-status-inspection shrink-0">
          <span className="font-label text-label-sm whitespace-nowrap">
            {lang === 'ms' ? 'Perlu Semakan' : 'Inspection'}
          </span>
        </span>
      </header>

      <div className="grid grid-cols-2 gap-2.5">
        {CHECKLIST_ITEMS.map((item, idx) => (
          <label
            key={item.id}
            className={`${
              idx === CHECKLIST_ITEMS.length - 1 ? 'col-span-2' : ''
            } flex items-center gap-2 rounded-md bg-light-surface-container-low/80 px-3 py-2 cursor-pointer`}
          >
            <input
              type="checkbox"
              checked={Boolean(checks[item.id])}
              onChange={(e) =>
                setChecks((prev) => ({ ...prev, [item.id]: e.target.checked }))
              }
              className="rounded-sm border-light-outline text-light-primary focus:ring-light-primary"
            />
            <span className="font-body text-body-sm text-light-on-surface">
              {lang === 'ms' ? item.labelMs : item.labelEn}
            </span>
          </label>
        ))}
      </div>

      <footer className="flex items-center gap-3 pt-2 border-t border-light-outline-variant/40">
        <button
          type="button"
          onClick={() => {
            const failedItems = CHECKLIST_ITEMS.filter((i) => !checks[i.id]).map((i) =>
              lang === 'ms' ? i.labelMs : i.labelEn
            );
            onRejectInspection(
              bike.id,
              failedItems.length > 0
                ? failedItems.join(', ')
                : lang === 'ms'
                ? 'Kerosakan dikesan semasa semakan pulangan'
                : 'Damage detected during return inspection'
            );
            showToast(
              lang === 'ms'
                ? `${bike.code} direkodkan rosak & dialih ke penyelenggaraan.`
                : `${bike.code} marked damaged & moved to maintenance.`
            );
          }}
          className="flex-1 min-h-[44px] px-3 py-2 rounded-md bg-status-repair-bg text-status-repair hover:brightness-95 transition cursor-pointer whitespace-nowrap"
        >
          <span className="font-label text-label-lg">
            {lang === 'ms' ? 'Rekod Rosak' : 'Report Issue'}
          </span>
        </button>
        <button
          type="button"
          onClick={() => {
            onApproveInspection(bike.id);
            showToast(
              lang === 'ms'
                ? `${bike.code} disahkan OK dan kini Tersedia.`
                : `${bike.code} approved OK and is now Available.`
            );
          }}
          className="flex-1 min-h-[44px] px-3 py-2 rounded-md bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container transition cursor-pointer whitespace-nowrap"
        >
          <span className="font-label text-label-lg">
            {lang === 'ms' ? 'Sahkan OK' : 'Approve OK'}
          </span>
        </button>
      </footer>
    </section>
  );

  const filteredFines = fines.filter((f) =>
    fineFilter === 'all' ? true : f.status === fineFilter
  );

  const renderFinesTable = () => (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-title text-title-lg text-light-on-surface">
          {lang === 'ms' ? 'Rekod Denda & Akaun Disekat' : 'Fine Records & Blocked Accounts'}
        </h2>
        <div className="flex items-center gap-2">
          <span className="font-body text-body-sm text-light-on-surface-variant">
            {lang === 'ms'
              ? 'Had sekatan automatik: RM 10.00 atau 3 lewat'
              : 'Auto-block threshold: RM 10.00 or 3 late'}
          </span>
          {section === 'fines' && (
            <div className="inline-flex items-center rounded-md bg-light-surface-container-low p-0.5 border border-light-outline-variant/60">
              {(['all', 'unpaid', 'paid'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFineFilter(status)}
                  className={`px-2.5 py-1 rounded text-label-sm cursor-pointer ${
                    fineFilter === status
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant'
                  }`}
                >
                  {status === 'all'
                    ? lang === 'ms'
                      ? 'Semua'
                      : 'All'
                    : status === 'unpaid'
                    ? lang === 'ms'
                      ? 'Belum Bayar'
                      : 'Unpaid'
                    : lang === 'ms'
                    ? 'Dibayar'
                    : 'Paid'}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="w-full overflow-x-auto rounded-lg bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-outline-variant/60 shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low/80 border-b border-light-outline-variant/60">
            <tr>
              <th scope="col" className="px-4 py-3">
                <span className="font-label text-label-lg text-light-on-surface">
                  {lang === 'ms' ? 'Peminjam' : 'Borrower'}
                </span>
              </th>
              <th scope="col" className="px-4 py-3">
                <span className="font-label text-label-lg text-light-on-surface">
                  {lang === 'ms' ? 'Jenis' : 'Type'}
                </span>
              </th>
              <th scope="col" className="px-4 py-3">
                <span className="font-label text-label-lg text-light-on-surface">
                  {lang === 'ms' ? 'Jumlah' : 'Amount'}
                </span>
              </th>
              <th scope="col" className="px-4 py-3">
                <span className="font-label text-label-lg text-light-on-surface">
                  {lang === 'ms' ? 'Status' : 'Status'}
                </span>
              </th>
              <th scope="col" className="px-4 py-3">
                <span className="font-label text-label-lg text-light-on-surface">
                  {lang === 'ms' ? 'Tindakan' : 'Action'}
                </span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant/40">
            {filteredFines.map((fine) => (
              <tr key={fine.id} className="hover:bg-light-surface-container-low/40 transition-colors">
                <td className="px-4 py-3">
                  <p className="font-body text-body-md text-light-on-surface">
                    {fine.borrowerName}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {lang === 'ms' ? fine.accountNote : fine.accountNoteEn}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <span className="font-body text-body-sm text-light-on-surface">
                    {lang === 'ms' ? fine.typeLabel : fine.typeLabelEn}
                  </span>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <span
                    className={`font-mono text-mono-md tabular-nums ${
                      fine.status === 'unpaid' ? 'text-light-error' : 'text-light-on-surface'
                    }`}
                  >
                    RM {fine.amountRm.toFixed(2)}
                  </span>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {fine.status === 'unpaid' ? (
                    <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-status-repair-bg text-status-repair whitespace-nowrap">
                      {lang === 'ms' ? 'Belum Bayar' : 'Unpaid'}
                    </span>
                  ) : (
                    <span className="inline-flex items-center font-label text-label-sm px-2.5 py-0.5 rounded-full bg-status-available-bg text-status-available whitespace-nowrap">
                      {lang === 'ms' ? 'Dibayar' : 'Paid'}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {fine.status === 'paid' ? (
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {lang === 'ms' ? 'Selesai' : 'Settled'}
                    </span>
                  ) : fine.amountRm >= 100 ? (
                    <button
                      type="button"
                      onClick={() => setContactModalFine(fine)}
                      className="min-h-[36px] px-3 py-1 rounded-md bg-light-surface-container-low border border-light-outline-variant/60 text-light-primary hover:bg-light-surface-container transition cursor-pointer whitespace-nowrap"
                    >
                      <span className="font-label text-label-sm whitespace-nowrap">
                        {lang === 'ms' ? 'Hubungi' : 'Contact'}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onMarkFinePaid(fine.id);
                        showToast(
                          lang === 'ms'
                            ? `Denda ${fine.borrowerName} ditandakan Dibayar.`
                            : `Fine for ${fine.borrowerName} marked as Paid.`
                        );
                      }}
                      className="min-h-[36px] px-3 py-1 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container transition cursor-pointer whitespace-nowrap"
                    >
                      <span className="font-label text-label-sm whitespace-nowrap">
                        {lang === 'ms' ? 'Tandakan Dibayar' : 'Mark Paid'}
                      </span>
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );

  return (
    <div className="relative min-h-screen w-full flex flex-col lg:flex-row bg-gradient-to-br from-light-surface via-light-surface-container-low to-light-primary-container/10">
      {/* Desktop Sidebar */}
      <aside className="w-full lg:w-72 lg:min-h-screen shrink-0 bg-light-surface-container-lowest/85 backdrop-blur-xl border-b lg:border-b-0 lg:border-r border-light-outline-variant/60 p-5 flex flex-col justify-between gap-6">
        <div className="flex flex-col gap-6">
          {/* Brand */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shadow-sm">
                <span className="material-symbols-outlined text-[22px]">pedal_bike</span>
              </div>
              <div>
                <p className="font-body text-title-md text-light-on-surface leading-tight">
                  KomanderBasikal
                </p>
                <p className="font-label text-label-sm text-light-primary">
                  {lang === 'ms' ? 'Portal Pegawai UiTM' : 'UiTM Officer Portal'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleLang}
              className="min-h-[32px] px-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant/60 text-light-primary font-label text-label-sm cursor-pointer"
            >
              {lang === 'ms' ? 'BM' : 'EN'}
            </button>
          </div>

          {/* Navigation Links */}
          <nav aria-label="Navigasi Pegawai" className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-[44px] px-3.5 py-2.5 rounded-md flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  <span className="flex items-center gap-3 whitespace-nowrap">
                    <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                    <span className="font-label text-label-lg">
                      {lang === 'ms' ? item.labelMs : item.labelEn}
                    </span>
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span
                      className={`font-label text-label-sm px-2 py-0.5 rounded-full tabular-nums ${
                        active
                          ? 'bg-light-secondary-container text-light-on-secondary-container'
                          : 'bg-status-inspection-bg text-status-inspection'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Officer Profile Card + Role Switch */}
        <div className="flex flex-col gap-2">
          <div className="rounded-lg bg-light-surface-container-low/80 border border-light-outline-variant/60 p-3 flex items-center gap-3">
            <ResilientImage
              src={STITCH_IMAGES.avatarOfficer}
              alt="Sarjan Mohd Fadzli"
              className="w-10 h-10 rounded-full object-cover border border-light-primary/30 shrink-0"
              fallbackIcon="badge"
            />
            <div className="min-w-0">
              <p className="font-label text-label-lg text-light-on-surface leading-tight truncate">
                Sarjan Mohd Fadzli
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                Stesen Pusat (st_pusat)
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onSwitchToBorrower}
              className="min-h-[38px] px-2.5 py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant/60 text-light-primary font-label text-label-sm hover:bg-light-surface-container transition cursor-pointer whitespace-nowrap"
            >
              {lang === 'ms' ? 'Mod Peminjam' : 'Borrower View'}
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="min-h-[38px] px-2.5 py-1.5 rounded-md bg-status-repair-bg text-status-repair font-label text-label-sm hover:brightness-95 transition cursor-pointer whitespace-nowrap"
            >
              {lang === 'ms' ? 'Log Keluar' : 'Sign Out'}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 px-4 lg:px-8 py-4 bg-light-surface-container-lowest/80 backdrop-blur-xl border-b border-light-outline-variant/50 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              {lang === 'ms'
                ? 'Operasi Stesen Pusat Komander'
                : 'Commander Central Station Operations'}
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              05/12/2026 · 10:45 AM (Asia/Kuala_Lumpur) · Kampus Shah Alam
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleExportCsv}
              className="min-h-[44px] px-4 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant/60 text-light-primary hover:bg-light-surface-container transition cursor-pointer flex items-center gap-2 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                download
              </span>
              <span className="font-label text-label-lg">
                {lang === 'ms' ? 'Eksport CSV' : 'Export CSV'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setCounterModalOpen(true)}
              className="min-h-[44px] px-4 py-2 rounded-md bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container transition cursor-pointer flex items-center gap-2 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                qr_code_scanner
              </span>
              <span className="font-label text-label-lg">
                {lang === 'ms' ? 'Pinjam Kaunter (<60s)' : 'Counter Loan (<60s)'}
              </span>
            </button>
          </div>
        </header>

        <main className="p-4 lg:p-8 flex flex-col gap-6 max-w-[1280px]">
          {toast && (
            <div
              role="status"
              className="rounded-md bg-status-available-bg border border-status-available/30 text-status-available px-4 py-2.5 font-label text-label-lg flex items-center justify-between"
            >
              <span>{toast}</span>
              <button
                type="button"
                onClick={() => setToast('')}
                className="cursor-pointer"
                aria-label="Tutup"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
          )}

          {/* KPI Row */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
            <article className="h-full rounded-lg bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-4 flex flex-col justify-between gap-2">
              <span className="font-label text-label-lg text-light-on-surface-variant">
                {lang === 'ms' ? 'Basikal Tersedia' : 'Available Bicycles'}
              </span>
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-display-lg text-status-available tabular-nums">
                  {pusatAvailCount}
                </span>
                <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-status-available-bg text-status-available whitespace-nowrap tabular-nums">
                  {fleetPercent}% Flit
                </span>
              </div>
            </article>

            <article className="h-full rounded-lg bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-4 flex flex-col justify-between gap-2">
              <span className="font-label text-label-lg text-light-on-surface-variant">
                {lang === 'ms' ? 'Sedang Dipinjam' : 'Currently On Loan'}
              </span>
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-display-lg text-status-on-loan tabular-nums">
                  {onLoanBikes.length}
                </span>
                <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-status-on-loan-bg text-status-on-loan whitespace-nowrap">
                  {onLoanBikes[0]?.code ?? 'Tiada'}
                </span>
              </div>
            </article>

            <article className="h-full rounded-lg bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-4 flex flex-col justify-between gap-2">
              <span className="font-label text-label-lg text-light-on-surface-variant">
                {lang === 'ms' ? 'Perlu Semakan' : 'Needs Inspection'}
              </span>
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-display-lg text-status-inspection tabular-nums">
                  {inspectionBikes.length}
                </span>
                <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-status-inspection-bg text-status-inspection whitespace-nowrap">
                  {inspectionBikes[0]?.code ?? 'Selesai'}
                </span>
              </div>
            </article>

            <article className="h-full rounded-lg bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-4 flex flex-col justify-between gap-2">
              <span className="font-label text-label-lg text-light-on-surface-variant">
                {lang === 'ms' ? 'Denda Belum Dibayar' : 'Unpaid Fines'}
              </span>
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-display-lg text-status-repair tabular-nums">
                  RM {Math.round(unpaidTotal)}
                </span>
                <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-status-repair-bg text-status-repair whitespace-nowrap tabular-nums">
                  {unpaidFines.length} {lang === 'ms' ? 'Kes' : 'Cases'}
                </span>
              </div>
            </article>
          </section>

          {/* Section Views */}
          {section === 'dashboard' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5">
                {activeInspectionBike ? (
                  renderInspectionCard(activeInspectionBike)
                ) : (
                  <section className="rounded-lg bg-light-surface-container-lowest/75 border border-light-outline-variant/60 shadow-sm p-6 text-center flex flex-col gap-2">
                    <span className="material-symbols-outlined text-status-available text-[32px]">
                      task_alt
                    </span>
                    <h2 className="font-title text-title-md text-light-on-surface">
                      {lang === 'ms'
                        ? 'Semua Pulangan Telah Disemak'
                        : 'All Returns Inspected'}
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {lang === 'ms'
                        ? 'Tiada basikal menunggu semakan 7 perkara buat masa ini.'
                        : 'No bicycles awaiting 7-point inspection right now.'}
                    </p>
                  </section>
                )}
              </div>
              <div className="lg:col-span-7">{renderFinesTable()}</div>
            </div>
          )}

          {section === 'counter' && (
            <section className="rounded-lg bg-light-surface-container-lowest/80 border border-light-outline-variant/60 shadow-sm p-5 max-w-xl flex flex-col gap-4">
              <h2 className="font-title text-title-lg text-light-on-surface">
                {lang === 'ms'
                  ? 'Kaunter Pinjaman Pantas (<60s)'
                  : 'Express Counter Loan (<60s)'}
              </h2>
              <form onSubmit={handleCounterSubmit} className="flex flex-col gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-lg text-light-on-surface">
                    {lang === 'ms' ? 'Nama Pelajar / Staf' : 'Student / Staff Name'}
                  </span>
                  <input
                    type="text"
                    value={counterStudentName}
                    onChange={(e) => setCounterStudentName(e.target.value)}
                    className="min-h-[44px] px-3 py-2 rounded-md border border-light-outline-variant bg-white font-body text-body-md"
                    required
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-lg text-light-on-surface">
                    {lang === 'ms' ? 'No. Matrik / Staf' : 'Student / Staff ID'}
                  </span>
                  <input
                    type="text"
                    value={counterStudentId}
                    onChange={(e) => setCounterStudentId(e.target.value)}
                    className="min-h-[44px] px-3 py-2 rounded-md border border-light-outline-variant bg-white font-mono text-body-md"
                    required
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-lg text-light-on-surface">
                    {lang === 'ms' ? 'Pilih Unit Basikal Tersedia' : 'Select Available Bicycle'}
                  </span>
                  <select
                    value={counterBikeId}
                    onChange={(e) => setCounterBikeId(e.target.value)}
                    className="min-h-[44px] px-3 py-2 rounded-md border border-light-outline-variant bg-white font-body text-body-md"
                  >
                    {bicycles
                      .filter((b) => b.status === 'available')
                      .map((b) => {
                        const st = stations.find((s) => s.id === b.stationId);
                        return (
                          <option key={b.id} value={b.id}>
                            {b.code} — {b.model} ({st?.name})
                          </option>
                        );
                      })}
                  </select>
                </label>
                <button
                  type="submit"
                  className="min-h-[46px] px-4 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg cursor-pointer hover:bg-light-primary-container transition"
                >
                  {lang === 'ms' ? 'Keluarkan Pinjaman Kaunter' : 'Issue Counter Loan'}
                </button>
              </form>
            </section>
          )}

          {section === 'inspection' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {inspectionBikes.length > 0 ? (
                inspectionBikes.map((bike) => <div key={bike.id}>{renderInspectionCard(bike)}</div>)
              ) : (
                <div className="col-span-full rounded-lg bg-light-surface-container-lowest/75 border border-light-outline-variant/60 p-8 text-center">
                  <p className="font-title text-title-md text-light-on-surface">
                    {lang === 'ms'
                      ? 'Tiada basikal menunggu semakan pulangan.'
                      : 'No bicycles awaiting return inspection.'}
                  </p>
                </div>
              )}
            </div>
          )}

          {section === 'overdue' && (
            <section className="rounded-lg bg-light-surface-container-lowest/75 border border-light-outline-variant/60 shadow-sm overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low/80 border-b border-light-outline-variant/60">
                  <tr>
                    <th className="px-4 py-3 font-label text-label-lg">
                      {lang === 'ms' ? 'Basikal' : 'Bicycle'}
                    </th>
                    <th className="px-4 py-3 font-label text-label-lg">
                      {lang === 'ms' ? 'Peminjam' : 'Borrower'}
                    </th>
                    <th className="px-4 py-3 font-label text-label-lg">
                      {lang === 'ms' ? 'Dijangka Pulang' : 'Due Time'}
                    </th>
                    <th className="px-4 py-3 font-label text-label-lg">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/40">
                  {onLoanBikes.map((bike) => (
                    <tr key={bike.id}>
                      <td className="px-4 py-3 font-mono text-mono-md text-light-primary">
                        {bike.code} · {bike.model}
                      </td>
                      <td className="px-4 py-3 font-body text-body-md">
                        {bike.borrowerName ?? activeLoan?.borrowerName ?? 'Peminjam UiTM'} (
                        {bike.borrowerId ?? activeLoan?.borrowerId ?? '2023456781'})
                      </td>
                      <td className="px-4 py-3 font-mono text-body-md tabular-nums">
                        {bike.expectedReturn ?? activeLoan?.dueTimeLabel ?? '5:30 PM'}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-status-on-loan-bg text-status-on-loan">
                          {lang === 'ms' ? 'Sedang Dipinjam' : 'On Loan'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {onLoanBikes.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-center text-light-on-surface-variant">
                        {lang === 'ms' ? 'Tiada pinjaman aktif.' : 'No active loans.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </section>
          )}

          {section === 'fines' && renderFinesTable()}

          {section === 'maintenance' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {damageReports.map((report) => (
                <article
                  key={report.id}
                  className="rounded-lg bg-light-surface-container-lowest/75 border border-light-outline-variant/60 shadow-sm p-4 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-mono-md text-light-primary">
                        {report.id} · {report.bikeCode}
                      </span>
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {report.bikeModel} ({report.category})
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {report.reportedBy} · {report.reportedAt}
                      </p>
                    </div>
                    <span
                      className={`font-label text-label-sm px-2.5 py-0.5 rounded-full ${
                        report.status === 'resolved'
                          ? 'bg-status-available-bg text-status-available'
                          : 'bg-status-repair-bg text-status-repair'
                      }`}
                    >
                      {report.status === 'resolved'
                        ? lang === 'ms'
                          ? 'Selesai Baiki'
                          : 'Resolved'
                        : `${report.severity} · ${report.confidence}%`}
                    </span>
                  </div>

                  <p className="font-body text-body-sm text-light-on-surface">
                    {report.description}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant bg-light-surface-container-low rounded-md p-2.5">
                    {lang === 'ms' ? report.summaryMs : report.summaryEn}
                  </p>

                  {report.status === 'open' && (
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant/40">
                      <select
                        value={report.severity}
                        onChange={(e) =>
                          onResolveDamageReport(
                            report.id,
                            e.target.value as DamageReport['severity']
                          )
                        }
                        aria-label="Sahkan tahap keterukan"
                        className="min-h-[38px] px-2.5 py-1 rounded-md border border-light-outline-variant bg-white font-label text-label-sm"
                      >
                        <option value="Kritikal">Kritikal</option>
                        <option value="Sederhana">Sederhana</option>
                        <option value="Ringan">Ringan</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          onResolveDamageReport(report.id);
                          showToast(
                            lang === 'ms'
                              ? `${report.bikeCode} selesai dibaiki dan kini Tersedia.`
                              : `${report.bikeCode} repaired and now Available.`
                          );
                        }}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer hover:bg-light-primary-container transition"
                      >
                        {lang === 'ms' ? 'Selesai Baiki (Tersedia)' : 'Mark Repaired'}
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Contact Borrower Modal */}
      {contactModalFine && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-5 shadow-xl flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="font-title text-title-lg text-light-on-surface">
                {lang === 'ms' ? 'Hubungi Peminjam' : 'Contact Borrower'}
              </h3>
              <button
                type="button"
                onClick={() => setContactModalFine(null)}
                className="cursor-pointer text-light-on-surface-variant"
                aria-label="Tutup"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <p className="font-body text-body-md text-light-on-surface">
              {contactModalFine.borrowerName} ({contactModalFine.studentId})
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {lang === 'ms' ? contactModalFine.typeLabel : contactModalFine.typeLabelEn} ·{' '}
              <span className="font-mono text-light-error">
                RM {contactModalFine.amountRm.toFixed(2)}
              </span>
            </p>
            <div className="rounded-md bg-light-surface-container-low p-3 font-mono text-body-sm text-light-primary">
              {contactModalFine.studentId}@student.uitm.edu.my
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  showToast(
                    lang === 'ms'
                      ? `Notis peringatan dihantar kepada ${contactModalFine.borrowerName}.`
                      : `Reminder notice sent to ${contactModalFine.borrowerName}.`
                  );
                  setContactModalFine(null);
                }}
                className="flex-1 min-h-[42px] px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg cursor-pointer"
              >
                {lang === 'ms' ? 'Hantar Notis E-mel' : 'Send Email Notice'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onMarkFinePaid(contactModalFine.id);
                  setContactModalFine(null);
                  showToast(
                    lang === 'ms'
                      ? `Kes ${contactModalFine.borrowerName} ditandakan Dibayar.`
                      : `Case for ${contactModalFine.borrowerName} marked Paid.`
                  );
                }}
                className="min-h-[42px] px-3 py-2 rounded-md bg-status-available-bg text-status-available font-label text-label-sm cursor-pointer"
              >
                {lang === 'ms' ? 'Selesai Bayar' : 'Mark Paid'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Counter Loan Modal */}
      {counterModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-5 shadow-xl flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="font-title text-title-lg text-light-on-surface">
                {lang === 'ms' ? 'Pinjam Kaunter (<60s)' : 'Counter Loan (<60s)'}
              </h3>
              <button
                type="button"
                onClick={() => setCounterModalOpen(false)}
                className="cursor-pointer text-light-on-surface-variant"
                aria-label="Tutup"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <form onSubmit={handleCounterSubmit} className="flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">
                  {lang === 'ms' ? 'Nama Pelajar' : 'Student Name'}
                </span>
                <input
                  type="text"
                  value={counterStudentName}
                  onChange={(e) => setCounterStudentName(e.target.value)}
                  className="min-h-[42px] px-3 py-2 rounded-md border border-light-outline-variant bg-white font-body text-body-md"
                  required
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">
                  {lang === 'ms' ? 'No. Matrik' : 'Student ID'}
                </span>
                <input
                  type="text"
                  value={counterStudentId}
                  onChange={(e) => setCounterStudentId(e.target.value)}
                  className="min-h-[42px] px-3 py-2 rounded-md border border-light-outline-variant bg-white font-mono text-body-md"
                  required
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">
                  {lang === 'ms' ? 'Basikal Tersedia' : 'Available Bike'}
                </span>
                <select
                  value={counterBikeId}
                  onChange={(e) => setCounterBikeId(e.target.value)}
                  className="min-h-[42px] px-3 py-2 rounded-md border border-light-outline-variant bg-white font-body text-body-md"
                >
                  {bicycles
                    .filter((b) => b.status === 'available')
                    .map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.code} — {b.model}
                      </option>
                    ))}
                </select>
              </label>
              <button
                type="submit"
                className="min-h-[44px] px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg cursor-pointer hover:bg-light-primary-container transition"
              >
                {lang === 'ms' ? 'Sahkan Pinjaman Kaunter' : 'Confirm Counter Loan'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
