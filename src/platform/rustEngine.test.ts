// @vitest-environment happy-dom
import { describe, expect, it, vi, afterEach } from 'vitest';
import {
  fetchRustEngineStatus,
  parsePptxWithRust,
  generateQrWithRust,
  cleanDocumentWithRust,
  stitchIdCardWithRust,
  searchDocumentPagesWithRust,
  inspectPdfWithRust,
  simplifyInkWithRust,
  exportInkSvgWithRust,
  sealBytesWithRust,
  unsealBytesWithRust,
} from './rustEngine';

describe('rustEngine platform integration', () => {
  const originalTauriInternals = (window as { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__;

  afterEach(() => {
    if (originalTauriInternals === undefined) {
      delete (window as { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__;
    } else {
      (window as { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__ = originalTauriInternals;
    }
    vi.restoreAllMocks();
  });

  it('returns web/WASM fallback status when not running in Tauri', async () => {
    const status = await fetchRustEngineStatus();
    expect(status.isActive).toBe(true);
    expect(status.version).toContain('Rust WASM / Web Mode');
    expect(status.modules).toContain('otium-core (Bilingual Typography, Search Normalization & 8 OLED Themes)');
  });

  it('safely returns null for native calls when not running in Tauri', async () => {
    const dummyBytes = new Uint8Array([1, 2, 3]);
    expect(await parsePptxWithRust(dummyBytes)).toBeNull();
    expect(await generateQrWithRust('OTM-1234')).toBeNull();
    expect(await cleanDocumentWithRust(dummyBytes)).toBeNull();
    expect(await stitchIdCardWithRust(dummyBytes, dummyBytes)).toBeNull();
    expect(await searchDocumentPagesWithRust('doc-1', 'تجربة', ['محتوى تجربة'])).toBeNull();
    expect(await inspectPdfWithRust(dummyBytes)).toBeNull();
    expect(await simplifyInkWithRust([{ x: 0, y: 0, pressure: 1, timestamp_ms: 1 }])).toBeNull();
    expect(await exportInkSvgWithRust(100, 100, [])).toBeNull();
    expect(await sealBytesWithRust(dummyBytes, 'secret')).toBeNull();
    expect(await unsealBytesWithRust(dummyBytes, 'secret')).toBeNull();
  });
});
