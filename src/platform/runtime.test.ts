import { afterEach, describe, expect, it, vi } from 'vitest';
import { getFormFactor, getPlatformLabel, isTauriRuntime, openExternalLink } from './runtime';

afterEach(() => vi.unstubAllGlobals());

describe('platform runtime', () => {
  it('always reports browser web runtime', () => {
    expect(isTauriRuntime()).toBe(false);
    expect(getPlatformLabel()).toBe('Web');
  });

  it('detects mobile vs desktop form factor from navigator', () => {
    vi.stubGlobal('navigator', { userAgent: 'Android 14', maxTouchPoints: 5 });
    expect(getFormFactor()).toBe('mobile');
    vi.stubGlobal('navigator', { userAgent: 'Windows NT 10.0', maxTouchPoints: 0 });
    expect(getFormFactor()).toBe('desktop');
  });

  it('opens safe external links in a new browser tab', async () => {
    const openSpy = vi.fn();
    vi.stubGlobal('window', { open: openSpy });
    await openExternalLink('https://github.com/XRTM8/Otium-Mobile');
    expect(openSpy).toHaveBeenCalledWith('https://github.com/XRTM8/Otium-Mobile', '_blank', 'noopener,noreferrer');
  });
});
