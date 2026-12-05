import React, { useEffect } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  HardDrive,
  Loader2,
  RefreshCw,
  Upload,
} from 'lucide-react';
import type { Language } from '../../core/i18n/translations';
import type { StorageSummary } from '../../core/storage/documents';
import type { UpdateSnapshot } from '../../core/updates/types';
import type { RestoreSummary } from '../../core/storage/backupFormat';
import type { SaveTextOutcome } from '../../platform/saveFile';
import { getCurrentVersion } from '../../core/updates/currentVersion';
import { getPlatformLabel } from '../../platform/runtime';
import { UpdateStatus } from './UpdateStatus';

interface UpdateControls {
  snapshot: UpdateSnapshot | null;
  isChecking: boolean;
  isInstalling: boolean;
  check: () => Promise<void>;
  install: () => Promise<void>;
  openManualDownload: () => Promise<void>;
}

function formatBytes(bytes: number): string {
  if (!bytes) return '0 MB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export const DataTabPanel: React.FC<{
  ar: boolean;
  storage: StorageSummary | null;
  dataBusy: 'export' | 'import' | null;
  dataNotice: { tone: 'success' | 'error'; text: string } | null;
  importInputRef: React.RefObject<HTMLInputElement | null>;
  onExportBackup?: () => Promise<SaveTextOutcome>;
  onImportBackup?: (text: string) => Promise<RestoreSummary>;
  onExport: () => void;
  onImportFile: (file: File) => void;
}> = ({
  ar,
  storage,
  dataBusy,
  dataNotice,
  importInputRef,
  onExportBackup,
  onImportBackup,
  onExport,
  onImportFile,
}) => (
  <div className="space-y-3 animate-in fade-in-50 duration-150">
    <div className="rounded-2xl border border-line-subtle bg-hover-subtle p-3.5 space-y-2">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="flex items-center gap-1.5 font-semibold text-ink">
          <HardDrive className="h-4 w-4 text-accent" />
          {ar ? 'مساحة الكتب المحفوظة' : 'Stored books'}
        </span>
        <span className="font-mono text-[11px] text-ink-muted">
          {storage ? `${storage.documents} / ${storage.maxDocuments}` : '—'}
        </span>
      </div>
      <div className="flex items-center justify-between text-[10px] text-ink-muted font-mono">
        <span dir="ltr" className="inline-block">
          {storage ? formatBytes(storage.bytes) : '—'} / {formatBytes(1024 * 1024 * 1024)}
        </span>
        {storage && storage.restoredOnly > 0 && (
          <span className="font-sans text-ink-faint">
            {ar ? `${storage.restoredOnly} بانتظار إعادة الاستيراد` : `${storage.restoredOnly} awaiting re-import`}
          </span>
        )}
      </div>
      <p className="text-[10px] leading-relaxed text-ink-muted">
        {ar
          ? 'يبقي Otium أحدث ١٢ كتاباً ضمن مساحة ١ جيجابايت. الكتب الأقدم تحتفظ بملاحظاتها وتقدّم القراءة، ويمكن إعادة استيراد ملفاتها لاحقاً.'
          : 'Otium keeps the 12 most recent books within 1 GB. Older books keep their notes and progress, and their PDFs can be re-imported later.'}
      </p>
    </div>

    <div className="rounded-2xl border border-line-subtle bg-surface p-3.5 space-y-2.5">
      <div className="flex items-start gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
          <Download className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-semibold text-ink">
            {ar ? 'نسخة احتياطية من البيانات' : 'Back up your data'}
          </div>
          <p className="mt-0.5 text-[10px] leading-relaxed text-ink-muted">
            {ar
              ? 'ملف JSON صغير يحتوي على تقدّم القراءة والاقتباسات والملاحظات والإشارات والإعدادات. لا يتضمن ملفات PDF.'
              : 'A small JSON file with reading progress, highlights, notes, bookmarks and settings. PDF files are not included.'}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onExport}
        disabled={!onExportBackup || dataBusy !== null}
        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-accent px-3 py-2 text-xs font-semibold text-on-accent transition-colors hover:bg-accent-strong disabled:opacity-60"
      >
        {dataBusy === 'export' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
        <span>{ar ? 'تصدير نسخة احتياطية' : 'Export backup'}</span>
      </button>
    </div>

    <div className="rounded-2xl border border-line-subtle bg-surface p-3.5 space-y-2.5">
      <div className="flex items-start gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-line bg-hover-subtle text-ink-muted">
          <Upload className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-semibold text-ink">
            {ar ? 'استعادة نسخة احتياطية' : 'Restore a backup'}
          </div>
          <p className="mt-0.5 text-[10px] leading-relaxed text-ink-muted">
            {ar
              ? 'ادمج البيانات المستعادة مع بياناتك الحالية. الاقتباسات والإشارات المتطابقة تُحدَّث دون تكرار.'
              : 'Merge restored data with what is already here. Matching highlights and bookmarks are updated, never duplicated.'}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => importInputRef.current?.click()}
        disabled={!onImportBackup || dataBusy !== null}
        className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-line bg-hover-subtle px-3 py-2 text-xs font-semibold text-ink transition-colors hover:bg-hover disabled:opacity-60"
      >
        {dataBusy === 'import' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
        <span>{ar ? 'اختيار ملف الاستعادة' : 'Choose backup file'}</span>
      </button>
      <input
        ref={importInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) onImportFile(file);
        }}
      />
    </div>

    {dataNotice && (
      <div
        role="status"
        className={`flex items-start gap-2 rounded-2xl border p-3 text-[11px] leading-relaxed ${
          dataNotice.tone === 'success'
            ? 'border-emerald-500/25 bg-emerald-500/10 text-success-ink'
            : 'border-rose-500/25 bg-rose-500/10 text-danger-ink'
        }`}
      >
        {dataNotice.tone === 'success' ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
        ) : (
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        )}
        <span>{dataNotice.text}</span>
      </div>
    )}
  </div>
);

export const AboutTabPanel: React.FC<{
  ar: boolean;
  lang: Language;
  hasUpdateAdapter: boolean;
  updates: UpdateControls;
}> = ({ ar, lang, hasUpdateAdapter, updates }) => {
  useEffect(() => {
    if (hasUpdateAdapter && !updates.snapshot && !updates.isChecking) {
      void updates.check();
    }
  }, [hasUpdateAdapter, updates]);

  return (
    <div className="space-y-3 animate-in fade-in-50 duration-150">
      <div className="rounded-2xl bg-hover-subtle border border-line-subtle p-4 flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-bold text-ink">Otium</div>
          <div className="text-[11px] text-ink-muted font-mono mt-0.5">
            v{getCurrentVersion()} · {getPlatformLabel()}
          </div>
        </div>
        {updates.snapshot?.phase === 'available' ? (
          <div className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400">
            {ar ? `يتوفر إصدار ${updates.snapshot.latestVersion}` : `v${updates.snapshot.latestVersion} available`}
          </div>
        ) : updates.snapshot?.phase === 'ready' ? (
          <div className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
            {ar ? 'جاهز للتثبيت' : 'Ready to install'}
          </div>
        ) : updates.snapshot?.phase === 'downloading' ? (
          <div className="text-[10px] font-medium px-2.5 py-1 rounded-full bg-accent/15 border border-accent/25 text-highlight animate-pulse">
            {ar ? 'جارٍ التنزيل…' : 'Downloading…'}
          </div>
        ) : updates.snapshot?.phase === 'up-to-date' ? (
          <div className="text-[10px] px-2.5 py-1 rounded-full bg-accent/15 border border-accent/25 text-highlight">
            {ar ? 'أحدث إصدار' : 'Latest version'}
          </div>
        ) : updates.snapshot?.phase === 'error' ? (
          <div className="text-[10px] px-2.5 py-1 rounded-full bg-red-500/15 border border-red-500/25 text-red-500">
            {ar ? 'تعذر الفحص' : 'Check failed'}
          </div>
        ) : (
          <div className="text-[10px] px-2.5 py-1 rounded-full bg-hover-subtle border border-line-subtle text-ink-muted">
            {ar ? 'النسخة المثبتة' : 'Installed'}
          </div>
        )}
      </div>

      {hasUpdateAdapter ? (
        <button
          type="button"
          onClick={() => void updates.check()}
          disabled={updates.isChecking || updates.isInstalling}
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-2xl bg-hover-subtle border border-line hover:bg-hover text-xs font-medium text-ink disabled:opacity-60 transition-colors"
        >
          {updates.isChecking ? (
            <Loader2 className="w-4 h-4 animate-spin text-highlight" />
          ) : (
            <RefreshCw className="w-4 h-4 text-highlight" />
          )}
          {updates.isChecking
            ? ar
              ? 'جارٍ التحقق…'
              : 'Checking…'
            : ar
              ? 'التحقق من التحديثات'
              : 'Check for updates'}
        </button>
      ) : (
        <div className="text-[11px] text-ink-muted leading-relaxed px-1">
          {ar
            ? 'افتح نسخة Otium المثبتة على Windows أو Android للتحقق من التحديثات وتثبيتها.'
            : 'Open the installed Windows or Android app to check for and install updates.'}
        </div>
      )}

      {updates.snapshot && (
        <UpdateStatus
          snapshot={updates.snapshot}
          lang={lang}
          isInstalling={updates.isInstalling}
          onInstall={() => void updates.install()}
          onManualDownload={() => void updates.openManualDownload()}
          onRetry={() => void updates.check()}
        />
      )}

      <p className="text-[10px] text-ink-faint leading-relaxed px-1">
        {ar
          ? 'يشارك Windows وAndroid نفس الإصدار ونفس ملاحظات الإصدار. يختلف شكل الواجهة فقط.'
          : 'Windows and Android share the same version and release notes. Only the interface shell differs.'}
      </p>
    </div>
  );
};
