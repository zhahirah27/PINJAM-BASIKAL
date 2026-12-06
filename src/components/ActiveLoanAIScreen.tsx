import { useEffect, useRef, useState } from 'react';
import { t } from '../i18n/translations';
import type { ActiveLoan, ChatMessage, Language, Station } from '../types';

interface ActiveLoanAIScreenProps {
  lang: Language;
  activeLoan: ActiveLoan | null;
  stations: Station[];
  messages: ChatMessage[];
  onSendMessage: (userMsg: string) => Promise<void>;
  isAiLoading: boolean;
  aiError: string;
  onReturnBike: (stationId: string) => void;
  onReportDamage: () => void;
  onQuickStartLoan: () => void;
}

function formatCountdown(msRemaining: number): string {
  const totalSec = Math.max(0, Math.floor(msRemaining / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, '0')).join(':');
}

export function ActiveLoanAIScreen({
  lang,
  activeLoan,
  stations,
  messages,
  onSendMessage,
  isAiLoading,
  aiError,
  onReturnBike,
  onReportDamage,
  onQuickStartLoan,
}: ActiveLoanAIScreenProps) {
  const copy = t(lang);
  const [now, setNow] = useState(() => Date.now());
  const [input, setInput] = useState('');
  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [returnStationId, setReturnStationId] = useState(stations[2]?.id ?? 'st_ptar');
  const chatScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isAiLoading]);

  const remainingMs = activeLoan ? Math.max(0, activeLoan.dueAt - now) : 0;
  const userMessageCount = messages.filter((m) => m.role === 'user').length;

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isAiLoading) return;
    setInput('');
    await onSendMessage(trimmed);
  };

  const quickPrompts =
    lang === 'ms'
      ? ['Denda lewat berapa?', 'Waktu operasi stesen?']
      : ['How much is late fine?', 'Station operating hours?'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      {/* Left Column: Active Countdown Hero + Return/Report Actions */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        {activeLoan ? (
          <>
            <section className="rounded-lg bg-light-primary text-light-on-primary p-5 shadow-md flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-status-on-loan-bg text-status-on-loan">
                  <span className="w-1.5 h-1.5 rounded-full bg-status-on-loan" />
                  <span className="font-label text-label-sm">{copy.onLoanStatus}</span>
                </span>
                <span className="font-mono text-mono-md text-light-secondary-container tabular-nums">
                  {activeLoan.id}
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <p className="font-body text-body-sm text-light-on-primary-container">
                    {copy.remainingTime}
                  </p>
                  <p className="font-mono text-mono-lg text-light-on-primary tabular-nums">
                    {formatCountdown(remainingMs)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-body text-body-sm text-light-on-primary-container">
                    {copy.returnBefore}
                  </p>
                  <p className="font-body text-title-md text-light-secondary-container tabular-nums">
                    {activeLoan.dueTimeLabel}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-light-on-primary/20 flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-light-on-primary-container truncate">
                  {activeLoan.bikeModel} · {activeLoan.bikeCode}
                </span>
                <span className="font-body text-body-sm text-light-on-primary-container shrink-0">
                  {activeLoan.stationName.replace('Stesen ', '')}
                </span>
              </div>
            </section>

            {/* Return & Report Actions */}
            <section className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setReturnModalOpen(true)}
                className="min-h-[48px] px-3 py-2.5 rounded-md bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  qr_code_scanner
                </span>
                <span className="font-label text-label-lg">{copy.returnBikeBtn}</span>
              </button>
              <button
                type="button"
                onClick={onReportDamage}
                className="min-h-[48px] px-3 py-2.5 rounded-md bg-status-repair-bg border border-status-repair/30 text-status-repair hover:brightness-95 transition cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  report_problem
                </span>
                <span className="font-label text-label-lg">{copy.reportDamageBtn}</span>
              </button>
            </section>
          </>
        ) : (
          <section className="rounded-lg bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-5 flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-md bg-light-primary/10 text-light-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[24px]">pedal_bike</span>
              </div>
              <div>
                <h2 className="font-title text-title-md text-light-on-surface">
                  {lang === 'ms' ? 'Tiada Pinjaman Aktif' : 'No Active Loan'}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {lang === 'ms'
                    ? 'Imbas QR basikal di stesen untuk memulakan pinjaman 4 jam.'
                    : 'Scan a bicycle QR code at any station to start a 4-hour loan.'}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={onQuickStartLoan}
                className="min-h-[44px] px-3 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg cursor-pointer hover:bg-light-primary-container transition"
              >
                {lang === 'ms' ? 'Pinjam Basikal' : 'Borrow Bike'}
              </button>
              <button
                type="button"
                onClick={onReportDamage}
                className="min-h-[44px] px-3 py-2 rounded-md bg-status-repair-bg border border-status-repair/30 text-status-repair font-label text-label-lg cursor-pointer hover:brightness-95 transition"
              >
                {copy.reportDamageBtn}
              </button>
            </div>
          </section>
        )}

        {/* Return Station Sheet/Modal */}
        {returnModalOpen && activeLoan && (
          <section className="rounded-lg bg-light-surface-container-lowest border border-light-primary/40 shadow-md p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="font-title text-title-md text-light-on-surface">
                {lang === 'ms' ? 'Pilih Stesen Pemulangan' : 'Select Return Station'}
              </h3>
              <button
                type="button"
                onClick={() => setReturnModalOpen(false)}
                className="text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                aria-label="Tutup"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {lang === 'ms'
                  ? 'Imbas QR stesen + basikal untuk semakan pegawai:'
                  : 'Scan station + bike QR for officer inspection:'}
              </span>
              <select
                value={returnStationId}
                onChange={(e) => setReturnStationId(e.target.value)}
                className="min-h-[44px] px-3 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md"
              >
                {stations.map((s) => (
                  <option key={s.id} value={s.id}>
                    {lang === 'ms' ? s.name : s.nameEn}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={() => {
                onReturnBike(returnStationId);
                setReturnModalOpen(false);
              }}
              className="w-full min-h-[44px] px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg cursor-pointer hover:bg-light-primary-container transition"
            >
              {lang === 'ms'
                ? `Sahkan Pemulangan (${activeLoan.bikeCode})`
                : `Confirm Return (${activeLoan.bikeCode})`}
            </button>
          </section>
        )}
      </div>

      {/* Right Column: Gemini AI Assistant Widget */}
      <section className="lg:col-span-7 rounded-lg bg-light-surface-container-lowest/75 backdrop-blur-xl border border-light-outline-variant/60 shadow-sm p-4 flex flex-col gap-3">
        <header className="flex items-center justify-between gap-2 pb-2 border-b border-light-outline-variant/40">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]">smart_toy</span>
            </div>
            <div className="min-w-0">
              <h2 className="font-body text-title-md text-light-on-surface truncate">
                {copy.aiTitle}
              </h2>
              <p className="font-label text-label-sm text-light-on-surface-variant truncate tabular-nums">
                Gemini · BM / EN · {userMessageCount}/20 {lang === 'ms' ? 'mesej/jam' : 'msgs/hr'}
              </p>
            </div>
          </div>
          <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-status-available-bg text-status-available shrink-0">
            {copy.aiOnline}
          </span>
        </header>

        {/* Chat Bubbles */}
        <div
          ref={chatScrollRef}
          className="flex flex-col gap-2.5 max-h-[300px] lg:max-h-[360px] overflow-y-auto pr-1"
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={
                msg.role === 'user'
                  ? 'self-end max-w-[85%] rounded-lg bg-light-primary text-light-on-primary px-3.5 py-2.5'
                  : 'self-start max-w-[90%] rounded-lg bg-light-surface-container-low border border-light-outline-variant/50 px-3.5 py-2.5'
              }
            >
              <p
                className={`font-body text-body-sm text-pretty ${
                  msg.role === 'user' ? 'text-light-on-primary' : 'text-light-on-surface'
                }`}
              >
                {msg.text}
              </p>
            </div>
          ))}
          {isAiLoading && (
            <div className="self-start rounded-lg bg-light-surface-container-low border border-light-outline-variant/50 px-3.5 py-2.5">
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {lang === 'ms' ? 'Pembantu AI sedang menaip...' : 'AI Assistant is typing...'}
              </p>
            </div>
          )}
        </div>

        {aiError && (
          <div
            role="alert"
            className="rounded-md bg-status-repair-bg/80 border border-status-repair/30 px-3 py-2 text-status-repair font-body text-body-sm"
          >
            {aiError}
          </div>
        )}

        {/* Quick Suggested Prompts */}
        <div className="flex flex-wrap gap-1.5">
          {quickPrompts.map((q) => (
            <button
              key={q}
              type="button"
              disabled={isAiLoading}
              onClick={() => onSendMessage(q)}
              className="min-h-[32px] px-2.5 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant/60 text-light-primary font-label text-label-sm hover:bg-light-surface-container transition cursor-pointer disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Chat Input */}
        <form onSubmit={handleChatSubmit} className="flex items-center gap-2 pt-1">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={copy.aiPlaceholder}
            disabled={isAiLoading || userMessageCount >= 20}
            className="flex-1 min-h-[44px] px-3.5 py-2 rounded-md bg-light-surface-container-low/80 border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-sm focus:outline-none focus:border-light-primary"
          />
          <button
            type="submit"
            disabled={isAiLoading || !input.trim() || userMessageCount >= 20}
            aria-label={lang === 'ms' ? 'Hantar mesej' : 'Send message'}
            className="w-11 h-11 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0 hover:bg-light-primary-container disabled:opacity-50 transition cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">send</span>
          </button>
        </form>
      </section>
    </div>
  );
}
