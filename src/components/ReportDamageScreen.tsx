import { useRef, useState } from 'react';
import { STITCH_IMAGES } from '../data/seedData';
import { t } from '../i18n/translations';
import type { Bicycle, DamageReport, Language } from '../types';
import { ResilientImage } from './ResilientImage';

interface ReportDamageScreenProps {
  lang: Language;
  bike: Bicycle;
  nextReportId: string;
  onSubmitReport: (report: Omit<DamageReport, 'id' | 'reportedAt' | 'reportedBy' | 'status'>) => void;
}

interface TriageResult {
  severity: 'Kritikal' | 'Sederhana' | 'Ringan';
  confidence: number;
  summaryMs: string;
  summaryEn: string;
  recommendedStatus: 'Dalam Baiki' | 'Perlu Semakan';
}

const CATEGORIES = [
  { id: 'Brek', labelMs: 'Brek', labelEn: 'Brakes' },
  { id: 'Tayar', labelMs: 'Tayar', labelEn: 'Tyres' },
  { id: 'Rantai', labelMs: 'Rantai', labelEn: 'Chain' },
  { id: 'Rangka', labelMs: 'Rangka', labelEn: 'Frame' },
  { id: 'Lampu', labelMs: 'Lampu', labelEn: 'Lights' },
];

export function ReportDamageScreen({
  lang,
  bike,
  nextReportId,
  onSubmitReport,
}: ReportDamageScreenProps) {
  const copy = t(lang);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [category, setCategory] = useState('Brek');
  const [description, setDescription] = useState(
    'Brek belakang tidak mencengkam dan kabel kelihatan haus, bahaya untuk ditunggang.'
  );
  const [photos, setPhotos] = useState<Array<{ url: string; mimeType?: string; base64?: string }>>([
    { url: STITCH_IMAGES.bikeMountainRed },
  ]);
  const [triage, setTriage] = useState<TriageResult>({
    severity: 'Kritikal',
    confidence: 91,
    summaryMs:
      'Kabel brek belakang kelihatan haus dan tidak selamat untuk ditunggang. Basikal akan ditandakan Dalam Baiki serta-merta.',
    summaryEn:
      'Rear brake cable appears frayed and unsafe to ride. The bicycle will be marked Under Repair immediately.',
    recommendedStatus: 'Dalam Baiki',
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiError, setAiError] = useState('');
  const [uploadError, setUploadError] = useState('');

  const handleFileAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploadError('');

    const availableSlots = 4 - photos.length;
    const picked = files.slice(0, availableSlots);

    for (const file of picked) {
      if (file.size > 5 * 1024 * 1024) {
        setUploadError(
          lang === 'ms'
            ? `Fail "${file.name}" melebihi had 5 MB.`
            : `File "${file.name}" exceeds the 5 MB limit.`
        );
        continue;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        const commaIdx = result.indexOf(',');
        const base64 = commaIdx >= 0 ? result.slice(commaIdx + 1) : '';
        setPhotos((prev) =>
          prev.length < 4
            ? [...prev, { url: result, mimeType: file.type || 'image/jpeg', base64 }]
            : prev
        );
      };
      reader.readAsDataURL(file);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const runAiTriage = async () => {
    if (!description.trim()) {
      setAiError(
        lang === 'ms'
          ? 'Sila masukkan keterangan isu terlebih dahulu.'
          : 'Please enter an issue description first.'
      );
      return;
    }

    setIsAnalyzing(true);
    setAiError('');
    try {
      const encodedPhotos = photos
        .filter((p) => p.base64 && p.mimeType)
        .map((p) => ({ mimeType: p.mimeType!, data: p.base64! }));

      const res = await fetch('/api/ai/triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          description,
          photos: encodedPhotos,
          bikeCode: bike.code,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal menjalankan analisis triage AI.');
      }
      setTriage({
        severity: data.severity,
        confidence: data.confidence,
        summaryMs: data.summaryMs,
        summaryEn: data.summaryEn,
        recommendedStatus: data.recommendedStatus,
      });
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Ralat rangkaian AI.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    onSubmitReport({
      bikeId: bike.id,
      bikeCode: bike.code,
      bikeModel: bike.model,
      category,
      description: description.trim(),
      photoUrls: photos.map((p) => p.url),
      severity: triage.severity,
      confidence: triage.confidence,
      summaryMs: triage.summaryMs,
      summaryEn: triage.summaryEn,
      recommendedStatus: triage.recommendedStatus,
    });
  };

  const severityBadgeClass =
    triage.severity === 'Kritikal'
      ? 'bg-status-repair-bg text-status-repair'
      : triage.severity === 'Sederhana'
      ? 'bg-status-reserved-bg text-status-reserved'
      : 'bg-status-inspection-bg text-status-inspection';

  const severityDotClass =
    triage.severity === 'Kritikal'
      ? 'bg-status-repair'
      : triage.severity === 'Sederhana'
      ? 'bg-status-reserved'
      : 'bg-status-inspection';

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start"
    >
      {/* Left Column: Category Selection, Description & Photos */}
      <section className="lg:col-span-7 rounded-lg bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-4 lg:p-5 flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-body text-title-md text-light-on-surface">
            {copy.damageCategory}
          </h2>
          <span className="font-mono text-mono-md text-light-primary">{nextReportId}</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`min-h-[36px] px-3.5 rounded-full transition-colors cursor-pointer ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low border border-light-outline-variant/60 text-light-on-surface hover:bg-light-surface-container'
                }`}
              >
                <span className="font-label text-label-sm">
                  {lang === 'ms' ? cat.labelMs : cat.labelEn}
                </span>
              </button>
            );
          })}
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-lg text-light-on-surface">
            {copy.issueDesc}
          </span>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            className="rounded-md bg-light-surface-container-lowest/90 border border-light-outline-variant p-3 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
          />
        </label>

        {/* Photos (up to 4, max 5 MB) */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-lg text-light-on-surface">
              {copy.damagePhotos(photos.length)}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              {copy.maxPhotoSize}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {photos.map((photo, index) => (
              <div key={`${photo.url.slice(0, 32)}-${index}`} className="relative group">
                <ResilientImage
                  src={photo.url}
                  alt={`Foto kerosakan ${index + 1}`}
                  className="w-full h-16 rounded-md object-cover border border-light-primary/40"
                />
                <button
                  type="button"
                  onClick={() =>
                    setPhotos((prev) => prev.filter((_, idx) => idx !== index))
                  }
                  aria-label="Buang foto"
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-light-error text-light-on-error flex items-center justify-center shadow cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[12px]">close</span>
                </button>
              </div>
            ))}
            {photos.length < 4 && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Tambah foto kerosakan"
                className="h-16 rounded-md border border-dashed border-light-outline bg-light-surface-container-low/60 flex flex-col items-center justify-center text-light-primary hover:bg-light-surface-container transition cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">add_a_photo</span>
              </button>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileAdd}
            className="hidden"
          />
          {uploadError && (
            <p className="font-body text-body-sm text-light-error">{uploadError}</p>
          )}
        </div>
      </section>

      {/* Right Column: Gemini Multimodal AI Triage Card + Submit */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        <section className="rounded-lg bg-light-surface-container-lowest/75 backdrop-blur-xl border border-light-primary/30 shadow-sm p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-light-primary text-[20px]">
                auto_awesome
              </span>
              <h2 className="font-body text-title-md text-light-on-surface">
                {copy.aiTriageTitle}
              </h2>
            </div>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full shrink-0 ${severityBadgeClass}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${severityDotClass}`} />
              <span className="font-label text-label-sm tabular-nums whitespace-nowrap">
                {triage.severity} · {triage.confidence}%
              </span>
            </span>
          </div>

          <p className="font-body text-body-sm text-light-on-surface text-pretty">
            {lang === 'ms' ? (
              <>
                Ringkasan AI: {triage.summaryMs}{' '}
                <span className="font-semibold">({triage.recommendedStatus})</span>
              </>
            ) : (
              <>
                AI Summary: {triage.summaryEn}{' '}
                <span className="font-semibold">({triage.recommendedStatus})</span>
              </>
            )}
          </p>

          {aiError && (
            <div
              role="alert"
              className="rounded-md bg-status-repair-bg/80 border border-status-repair/30 px-3 py-2 text-status-repair font-body text-body-sm"
            >
              {aiError}
            </div>
          )}

          <button
            type="button"
            onClick={runAiTriage}
            disabled={isAnalyzing}
            className="min-h-[40px] px-3 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant/60 text-light-primary hover:bg-light-surface-container transition cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
            <span className="font-label text-label-sm">
              {isAnalyzing
                ? lang === 'ms'
                  ? 'Menganalisis dengan Gemini...'
                  : 'Analyzing with Gemini...'
                : copy.aiTriageBtn}
            </span>
          </button>

          <p className="font-label text-label-sm text-light-on-surface-variant">
            {copy.aiAdvisoryNote}
          </p>
        </section>

        <button
          type="submit"
          className="w-full min-h-[48px] px-4 py-3 rounded-md bg-light-primary text-light-on-primary shadow-md hover:bg-light-primary-container transition cursor-pointer flex items-center justify-center"
        >
          <span className="font-label text-label-lg">{copy.submitReportBtn}</span>
        </button>
      </div>
    </form>
  );
}
