import { describe, expect, it } from 'vitest';
import { parseLanTarget } from './beamLanTransport';

describe('beamLanTransport', () => {
  it('parses valid private LAN target codes and rejects public IPs', () => {
    const valid = parseLanTarget(`OTIUM-LAN:192.168.1.42:8765/${'a'.repeat(64)}`);
    expect(valid).toEqual({
      address: '192.168.1.42',
      port: 8765,
      key: 'A'.repeat(64),
    });

    expect(parseLanTarget(`OTIUM-LAN:8.8.8.8:8765/${'a'.repeat(64)}`)).toBeNull();
  });
});
