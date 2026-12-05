import type { UpdateAdapter } from '../../core/updates/types';

/**
 * Web/PWA builds rely on standard browser/service-worker updates rather than a native installer.
 */
export function getUpdateAdapter(): UpdateAdapter | null {
  return null;
}
