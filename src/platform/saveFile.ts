export type SaveTextOutcome = 'native-picker' | 'download' | 'unavailable';

function sanitizeFilename(raw: string, fallback = 'otium-export.txt'): string {
  const withoutControls = Array.from(raw)
    .map((ch) => (ch.charCodeAt(0) < 32 ? '_' : ch))
    .join('');
  const cleaned = withoutControls.replace(/[<>:"/\\|?*]/g, '_').trim();
  return cleaned || fallback;
}

export async function saveBlobFile(blob: Blob, fileName: string): Promise<boolean> {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  const safeName = sanitizeFilename(fileName, 'otium-export.pdf');
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = safeName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

interface NativeFileBridge {
  saveTextFile?: (content: string, fileName: string, mimeType: string) => boolean;
}

/**
 * Saves a text file through the Android Storage Access Framework when native,
 * and through a normal browser download everywhere else. The native path opens
 * the system picker so the reader decides the destination folder.
 */
export async function saveTextFile(
  fileName: string,
  content: string,
  mimeType = 'text/plain;charset=utf-8'
): Promise<SaveTextOutcome> {
  if (typeof window === 'undefined') return 'unavailable';

  const safeFileName = sanitizeFilename(fileName, 'otium-export.txt');

  // Support Android native FileBridge directly (works in Tauri Android and standalone APK WebView)
  const bridge = (window as Window & { OtiumFile?: NativeFileBridge }).OtiumFile;
  if (bridge?.saveTextFile) {
    try {
      const opened = bridge.saveTextFile(content, safeFileName, mimeType);
      if (opened !== false) return 'native-picker';
    } catch {
      // Fall through to the download path if the picker cannot open.
    }
  }

  try {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = safeFileName;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    return 'download';
  } catch {
    return 'unavailable';
  }
}
