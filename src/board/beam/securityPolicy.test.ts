import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { BEAM_RELAY_ORIGIN } from './beamSecurity';

it('keeps web connection policies aligned with the actual relay', () => {
  const html = readFileSync(new URL('../../../index.html', import.meta.url), 'utf8');
  expect(html).toContain(BEAM_RELAY_ORIGIN);
  expect(html).not.toContain("script-src 'self' 'unsafe-inline'");
  expect(html).not.toContain('wss: https:');
});
