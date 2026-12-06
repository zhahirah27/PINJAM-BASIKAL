import { useState } from 'react';
import { ActiveLoanAIScreen } from './components/ActiveLoanAIScreen';
import { BorrowerFinesScreen, BorrowerProfileScreen } from './components/BorrowerFinesProfile';
import { BorrowerHomeScreen } from './components/BorrowerHomeScreen';
import { BorrowerShell } from './components/BorrowerShell';
import { LoginScreen } from './components/LoginScreen';
import { OfficerDashboard } from './components/OfficerDashboard';
import { ReportDamageScreen } from './components/ReportDamageScreen';
import { ScanBorrowScreen } from './components/ScanBorrowScreen';
import { StationDetailScreen } from './components/StationDetailScreen';
import {
  INITIAL_BICYCLES,
  INITIAL_CHAT_MESSAGES,
  INITIAL_DAMAGE_REPORTS,
  INITIAL_FINES,
  INITIAL_NOTIFICATIONS,
  INITIAL_STATIONS,
} from './data/seedData';
import { t } from './i18n/translations';
import type {
  ActiveLoan,
  AppNotification,
  Bicycle,
  BorrowerScreen,
  ChatMessage,
  DamageReport,
  FineRecord,
  Language,
  UserRole,
} from './types';

function formatDueTimeLabel(dueAt: number): string {
  return new Date(dueAt).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export default function App() {
  const [lang, setLang] = useState<Language>('ms');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRole] = useState<UserRole>('borrower');
  const [borrowerScreen, setBorrowerScreen] = useState<BorrowerScreen>('home');

  const [stations] = useState(INITIAL_STATIONS);
  const [bicycles, setBicycles] = useState<Bicycle[]>(INITIAL_BICYCLES);
  const [fines, setFines] = useState<FineRecord[]>(INITIAL_FINES);
  const [damageReports, setDamageReports] = useState<DamageReport[]>(INITIAL_DAMAGE_REPORTS);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);

  const [selectedStationId, setSelectedStationId] = useState<string>('st_pusat');
  const [selectedBikeId, setSelectedBikeId] = useState<string>('bike_001');
  const [reportBikeId, setReportBikeId] = useState<string>('bike_010');
  const [flashlightOn, setFlashlightOn] = useState(false);

  // Active loan state for logged-in borrower Aiman Hakim (starts null so Screen 4 eligibility checks pass; borrowing creates r_003)
  const [activeLoan, setActiveLoan] = useState<ActiveLoan | null>(null);
  const [loanCounter, setLoanCounter] = useState(3);

  // AI Assistant state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  // Status banner feedback
  const [statusBanner, setStatusBanner] = useState('');

  const copy = t(lang);

  const pushBanner = (msg: string) => {
    setStatusBanner(msg);
    window.setTimeout(() => setStatusBanner(''), 4000);
  };

  const toggleLang = () => setLang((prev) => (prev === 'ms' ? 'en' : 'ms'));

  const handleLogin = (chosenRole: UserRole) => {
    setRole(chosenRole);
    setIsAuthenticated(true);
    if (chosenRole === 'borrower') {
      setBorrowerScreen('home');
    }
  };

  const handleSelectStation = (stationId: string) => {
    setSelectedStationId(stationId);
    setBorrowerScreen('station');
  };

  const handleReserveBike = (bikeId: string) => {
    setBicycles((prev) =>
      prev.map((b) =>
        b.id === bikeId
          ? { ...b, status: 'reserved', reservedUntil: Date.now() + 30 * 60 * 1000 }
          : b
      )
    );
    const bike = bicycles.find((b) => b.id === bikeId);
    pushBanner(
      lang === 'ms'
        ? `${bike?.code ?? ''} ditempah selama 30 minit. Sila imbas QR di stesen.`
        : `${bike?.code ?? ''} reserved for 30 minutes. Please scan QR at the station.`
    );
  };

  const handleCancelReservation = (bikeId: string) => {
    setBicycles((prev) =>
      prev.map((b) => (b.id === bikeId ? { ...b, status: 'available', reservedUntil: undefined } : b))
    );
  };

  const handleOpenBorrowForBike = (bikeId: string) => {
    setSelectedBikeId(bikeId);
    setBorrowerScreen('scan');
  };

  const handleConfirmBorrow = (bikeId: string) => {
    const bike = bicycles.find((b) => b.id === bikeId);
    const station = stations.find((s) => s.id === bike?.stationId);
    if (!bike || !station) return;

    const now = Date.now();
    // 3 hours 42 mins 18s (or 4 hours) matching Screen 5 feel
    const dueAt = now + (3 * 3600 + 42 * 60 + 18) * 1000;
    const newLoanId = `r_${String(loanCounter).padStart(3, '0')}`;
    setLoanCounter((c) => c + 1);

    const dueLabel = formatDueTimeLabel(dueAt);

    setActiveLoan({
      id: newLoanId,
      bikeId: bike.id,
      bikeCode: bike.code,
      bikeModel: bike.model,
      stationId: station.id,
      stationName: station.name,
      borrowerName: 'Aiman Hakim bin Roslan',
      borrowerId: '2023456781',
      startedAt: now,
      dueAt,
      dueTimeLabel: dueLabel,
    });

    setBicycles((prev) =>
      prev.map((b) =>
        b.id === bike.id
          ? {
              ...b,
              status: 'on_loan',
              expectedReturn: dueLabel,
              borrowerName: 'Aiman Hakim bin Roslan',
              borrowerId: '2023456781',
            }
          : b
      )
    );

    setBorrowerScreen('loan');
    pushBanner(
      lang === 'ms'
        ? `Pinjaman ${newLoanId} (${bike.code}) berjaya disahkan!`
        : `Loan ${newLoanId} (${bike.code}) confirmed!`
    );
  };

  const handleReturnBike = (returnStationId: string) => {
    if (!activeLoan) return;
    const returnedBikeId = activeLoan.bikeId;
    const returnedCode = activeLoan.bikeCode;
    const returnStation = stations.find((s) => s.id === returnStationId);

    setBicycles((prev) =>
      prev.map((b) =>
        b.id === returnedBikeId
          ? {
              ...b,
              stationId: returnStationId,
              status: 'inspection',
              conditionNote: 'Dipulangkan — menunggu semakan pegawai',
              conditionNoteEn: 'Returned — awaiting officer inspection',
              borrowerName: activeLoan.borrowerName,
              borrowerId: activeLoan.borrowerId,
            }
          : b
      )
    );

    setActiveLoan(null);
    setBorrowerScreen('home');
    pushBanner(
      lang === 'ms'
        ? `${returnedCode} dipulangkan di ${returnStation?.name ?? 'stesen'} untuk semakan pegawai.`
        : `${returnedCode} returned at ${returnStation?.nameEn ?? 'station'} for officer inspection.`
    );
  };

  const handleSendAiMessage = async (userText: string) => {
    const newUserMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      role: 'user',
      text: userText,
      timestamp: formatDueTimeLabel(Date.now()),
    };
    const updatedHistory = [...chatMessages, newUserMsg];
    setChatMessages(updatedHistory);
    setIsAiLoading(true);
    setAiError('');

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          history: chatMessages.map((m) => ({ role: m.role, text: m.text })),
          lang,
          activeLoan,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal menghubungi Pembantu AI.');
      }
      setChatMessages((prev) => [
        ...prev,
        {
          id: `msg_${Date.now() + 1}`,
          role: 'model',
          text: data.reply,
          timestamp: formatDueTimeLabel(Date.now()),
        },
      ]);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Ralat pelayan AI.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSubmitDamageReport = (
    payload: Omit<DamageReport, 'id' | 'reportedAt' | 'reportedBy' | 'status'>
  ) => {
    const nextId = `dr_${String(damageReports.length + 1).padStart(3, '0')}`;
    const newReport: DamageReport = {
      ...payload,
      id: nextId,
      reportedBy: 'Aiman Hakim (2023456781)',
      reportedAt: formatDueTimeLabel(Date.now()),
      status: 'open',
    };

    setDamageReports((prev) => [newReport, ...prev]);
    setBicycles((prev) =>
      prev.map((b) =>
        b.id === payload.bikeId
          ? {
              ...b,
              status: payload.recommendedStatus === 'Dalam Baiki' ? 'repair' : 'inspection',
              conditionNote: `${payload.category} · ${payload.severity} (${payload.recommendedStatus})`,
              conditionNoteEn: `${payload.category} · ${payload.severity}`,
            }
          : b
      )
    );

    if (activeLoan && activeLoan.bikeId === payload.bikeId) {
      setActiveLoan(null);
    }

    setBorrowerScreen('home');
    pushBanner(
      lang === 'ms'
        ? `Laporan ${nextId} dihantar! ${payload.bikeCode} ditandakan ${payload.recommendedStatus}.`
        : `Report ${nextId} submitted! ${payload.bikeCode} marked ${payload.recommendedStatus}.`
    );
  };

  // Officer Dashboard Handlers
  const handleApproveInspection = (bikeId: string) => {
    setBicycles((prev) =>
      prev.map((b) =>
        b.id === bikeId
          ? {
              ...b,
              status: 'available',
              conditionNote: 'Kondisi Cemerlang',
              conditionNoteEn: 'Excellent Condition',
              borrowerName: undefined,
              borrowerId: undefined,
              expectedReturn: undefined,
            }
          : b
      )
    );
  };

  const handleRejectInspection = (bikeId: string, notes: string) => {
    const bike = bicycles.find((b) => b.id === bikeId);
    if (!bike) return;
    const nextReportId = `dr_${String(damageReports.length + 1).padStart(3, '0')}`;
    setBicycles((prev) =>
      prev.map((b) =>
        b.id === bikeId
          ? {
              ...b,
              status: 'repair',
              conditionNote: notes,
              conditionNoteEn: notes,
            }
          : b
      )
    );
    setDamageReports((prev) => [
      {
        id: nextReportId,
        bikeId: bike.id,
        bikeCode: bike.code,
        bikeModel: bike.model,
        category: 'Semakan Pegawai',
        description: notes,
        photoUrls: [bike.imageUrl],
        severity: 'Sederhana',
        confidence: 95,
        summaryMs: `Direkod rosak semasa semakan pulangan: ${notes}`,
        summaryEn: `Logged damaged during return inspection: ${notes}`,
        recommendedStatus: 'Dalam Baiki',
        status: 'open',
        reportedBy: 'Sarjan Mohd Fadzli (Pegawai)',
        reportedAt: formatDueTimeLabel(Date.now()),
      },
      ...prev,
    ]);
  };

  const handleMarkFinePaid = (fineId: string) => {
    const receiptNum = `KMD-RCP-${String(fines.length + 1).padStart(4, '0')}`;
    setFines((prev) =>
      prev.map((f) =>
        f.id === fineId
          ? {
              ...f,
              status: 'paid',
              receiptNo: receiptNum,
              accountNote: `${f.studentId} · Resit ${receiptNum}`,
              accountNoteEn: `${f.studentId} · Receipt ${receiptNum}`,
              isBlocked: false,
            }
          : f
      )
    );
  };

  const handleCounterIssueLoan = (bikeId: string, studentName: string, studentId: string) => {
    const dueLabel = formatDueTimeLabel(Date.now() + 4 * 3600 * 1000);
    setBicycles((prev) =>
      prev.map((b) =>
        b.id === bikeId
          ? {
              ...b,
              status: 'on_loan',
              borrowerName: studentName,
              borrowerId: studentId,
              expectedReturn: dueLabel,
            }
          : b
      )
    );
  };

  const handleResolveDamageReport = (
    reportId: string,
    severityOverride?: DamageReport['severity']
  ) => {
    const target = damageReports.find((r) => r.id === reportId);
    if (!target) return;

    if (severityOverride) {
      setDamageReports((prev) =>
        prev.map((r) => (r.id === reportId ? { ...r, severity: severityOverride } : r))
      );
      return;
    }

    setDamageReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status: 'resolved' } : r))
    );
    setBicycles((prev) =>
      prev.map((b) =>
        b.id === target.bikeId
          ? {
              ...b,
              status: 'available',
              conditionNote: 'Selesai Baiki · Kondisi Cemerlang',
              conditionNoteEn: 'Repaired · Excellent Condition',
            }
          : b
      )
    );
  };

  const availableCount = bicycles.filter((b) => b.status === 'available').length;
  // Borrower Aiman Hakim's personal fine total (RM 0.00 by default)
  const borrowerUnpaidFineTotal = fines
    .filter((f) => f.studentId === '2023456781' && f.status === 'unpaid')
    .reduce((sum, f) => sum + f.amountRm, 0);

  if (!isAuthenticated) {
    return (
      <LoginScreen
        lang={lang}
        onToggleLang={setLang}
        onLogin={handleLogin}
        availableCount={availableCount}
        stationCount={stations.length}
      />
    );
  }

  if (role === 'officer') {
    return (
      <OfficerDashboard
        lang={lang}
        onToggleLang={toggleLang}
        stations={stations}
        bicycles={bicycles}
        fines={fines}
        damageReports={damageReports}
        activeLoan={activeLoan}
        onApproveInspection={handleApproveInspection}
        onRejectInspection={handleRejectInspection}
        onMarkFinePaid={handleMarkFinePaid}
        onCounterIssueLoan={handleCounterIssueLoan}
        onResolveDamageReport={handleResolveDamageReport}
        onSwitchToBorrower={() => {
          setRole('borrower');
          setBorrowerScreen('home');
        }}
        onLogout={() => setIsAuthenticated(false)}
      />
    );
  }

  // Borrower Contextual Headers
  const selectedStation =
    stations.find((s) => s.id === selectedStationId) ?? stations[0];
  const selectedStationAvail = bicycles.filter(
    (b) => b.stationId === selectedStation.id && b.status === 'available'
  ).length;
  const reportBike =
    bicycles.find((b) => b.id === (activeLoan?.bikeId ?? reportBikeId)) ??
    bicycles.find((b) => b.code === 'KMD-010') ??
    bicycles[0];
  const nextReportId = `dr_${String(damageReports.length + 1).padStart(3, '0')}`;

  let headerTitle: string | undefined;
  let headerSubtitle: string | undefined;
  let showBack = false;
  let onBack: (() => void) | undefined;
  let headerRightBadge: React.ReactNode | undefined;

  if (borrowerScreen === 'station') {
    headerTitle = lang === 'ms' ? selectedStation.name : selectedStation.nameEn;
    headerSubtitle = `${selectedStation.location.split('·')[0].trim()} · ${selectedStation.id}`;
    showBack = true;
    onBack = () => setBorrowerScreen('home');
    headerRightBadge = (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-status-available-bg text-status-available shrink-0">
        <span className="font-label text-label-sm tabular-nums whitespace-nowrap">
          {selectedStationAvail} {lang === 'ms' ? 'Tersedia' : 'Available'}
        </span>
      </span>
    );
  } else if (borrowerScreen === 'scan') {
    headerTitle = copy.scanHeader;
    headerSubtitle = copy.campus;
    showBack = true;
    onBack = () => setBorrowerScreen('home');
    headerRightBadge = (
      <button
        type="button"
        onClick={() => setFlashlightOn((f) => !f)}
        aria-label={lang === 'ms' ? 'Lampu Suluh' : 'Flashlight'}
        className={`w-10 h-10 rounded-full border flex items-center justify-center transition cursor-pointer ${
          flashlightOn
            ? 'bg-light-secondary-container border-light-secondary text-light-on-secondary-container'
            : 'bg-light-surface-container-low border-light-outline-variant/60 text-light-primary'
        }`}
      >
        <span className="material-symbols-outlined text-[20px]">
          {flashlightOn ? 'flashlight_off' : 'flashlight_on'}
        </span>
      </button>
    );
  } else if (borrowerScreen === 'loan') {
    headerTitle = copy.activeLoanTitle;
    headerSubtitle = '05/12/2026 · UTC+8';
  } else if (borrowerScreen === 'report') {
    headerTitle = copy.reportTitle;
    headerSubtitle = `${lang === 'ms' ? 'Basikal' : 'Bicycle'} ${reportBike.code} · ${
      reportBike.model
    }`;
    showBack = true;
    onBack = () => setBorrowerScreen('loan');
    headerRightBadge = (
      <span className="font-mono text-mono-md text-light-primary">{nextReportId}</span>
    );
  } else if (borrowerScreen === 'fines') {
    headerTitle = copy.navFines;
    headerSubtitle = '2023456781 · UiTM Shah Alam';
  } else if (borrowerScreen === 'profile') {
    headerTitle = copy.navProfile;
    headerSubtitle = 'Aiman Hakim bin Roslan';
  }

  return (
    <BorrowerShell
      lang={lang}
      onToggleLang={toggleLang}
      activeScreen={borrowerScreen}
      onNavigate={setBorrowerScreen}
      notifications={notifications}
      onMarkAllRead={() =>
        setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
      }
      headerTitle={headerTitle}
      headerSubtitle={headerSubtitle}
      showBack={showBack}
      onBack={onBack}
      headerRightBadge={headerRightBadge}
      showFloatingAI={borrowerScreen === 'home' || borrowerScreen === 'station'}
      onOpenAI={() => setBorrowerScreen('loan')}
    >
      {statusBanner && (
        <div
          role="status"
          className="mb-4 rounded-lg bg-status-available-bg border border-status-available/30 text-status-available px-4 py-2.5 font-label text-label-md flex items-center justify-between gap-2"
        >
          <span>{statusBanner}</span>
          <button
            type="button"
            onClick={() => setStatusBanner('')}
            aria-label="Tutup"
            className="cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      )}

      {borrowerScreen === 'home' && (
        <BorrowerHomeScreen
          lang={lang}
          stations={stations}
          bicycles={bicycles}
          activeLoan={activeLoan}
          unpaidFineTotal={borrowerUnpaidFineTotal}
          onSelectStation={handleSelectStation}
          onOpenScan={() => setBorrowerScreen('scan')}
          onOpenLoan={() => setBorrowerScreen('loan')}
        />
      )}

      {borrowerScreen === 'station' && (
        <StationDetailScreen
          lang={lang}
          station={selectedStation}
          bicycles={bicycles}
          hasActiveLoan={Boolean(activeLoan)}
          onReserveBike={handleReserveBike}
          onCancelReservation={handleCancelReservation}
          onBorrowBike={handleOpenBorrowForBike}
        />
      )}

      {borrowerScreen === 'scan' && (
        <ScanBorrowScreen
          lang={lang}
          stations={stations}
          bicycles={bicycles}
          selectedBikeId={selectedBikeId}
          onSelectBikeId={setSelectedBikeId}
          hasActiveLoan={Boolean(activeLoan)}
          unpaidFineTotal={borrowerUnpaidFineTotal}
          flashlightOn={flashlightOn}
          onConfirmBorrow={handleConfirmBorrow}
        />
      )}

      {borrowerScreen === 'loan' && (
        <ActiveLoanAIScreen
          lang={lang}
          activeLoan={activeLoan}
          stations={stations}
          messages={chatMessages}
          onSendMessage={handleSendAiMessage}
          isAiLoading={isAiLoading}
          aiError={aiError}
          onReturnBike={handleReturnBike}
          onReportDamage={() => {
            setReportBikeId(activeLoan?.bikeId ?? 'bike_010');
            setBorrowerScreen('report');
          }}
          onQuickStartLoan={() => setBorrowerScreen('scan')}
        />
      )}

      {borrowerScreen === 'report' && (
        <ReportDamageScreen
          lang={lang}
          bike={reportBike}
          nextReportId={nextReportId}
          onSubmitReport={handleSubmitDamageReport}
        />
      )}

      {borrowerScreen === 'fines' && (
        <BorrowerFinesScreen
          lang={lang}
          fines={fines.filter((f) => f.studentId === '2023456781')}
          unpaidTotal={borrowerUnpaidFineTotal}
        />
      )}

      {borrowerScreen === 'profile' && (
        <BorrowerProfileScreen
          lang={lang}
          onToggleLang={toggleLang}
          onSwitchToOfficer={() => setRole('officer')}
          onLogout={() => setIsAuthenticated(false)}
        />
      )}
    </BorrowerShell>
  );
}
