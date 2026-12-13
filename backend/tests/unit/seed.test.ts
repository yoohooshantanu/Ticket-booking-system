import {
  DEFAULT_SEED_ADMIN_PASSWORD,
  resolveSeedAdminPassword,
} from '../../src/utils/seedConfig';

describe('resolveSeedAdminPassword', () => {
  it('throws in production when SEED_ADMIN_PASSWORD is unset', () => {
    expect(() =>
      resolveSeedAdminPassword({
        NODE_ENV: 'production',
      })
    ).toThrow(/SEED_ADMIN_PASSWORD/i);
  });

  it('throws in production when SEED_ADMIN_PASSWORD is empty or whitespace', () => {
    expect(() =>
      resolveSeedAdminPassword({
        NODE_ENV: 'production',
        SEED_ADMIN_PASSWORD: '   ',
      })
    ).toThrow(/SEED_ADMIN_PASSWORD/i);
  });

  it('returns SEED_ADMIN_PASSWORD in production when explicitly set', () => {
    expect(
      resolveSeedAdminPassword({
        NODE_ENV: 'production',
        SEED_ADMIN_PASSWORD: 'StrongProdSeedPassword!2026',
      })
    ).toBe('StrongProdSeedPassword!2026');
  });

  it('allows the default fallback in development when SEED_ADMIN_PASSWORD is unset', () => {
    expect(
      resolveSeedAdminPassword({
        NODE_ENV: 'development',
      })
    ).toBe(DEFAULT_SEED_ADMIN_PASSWORD);
  });
});
