import { loadConfig } from '../../src/config';

describe('loadConfig JWT_SECRET validation', () => {
  it('rejects missing JWT_SECRET in production', () => {
    expect(() =>
      loadConfig({
        NODE_ENV: 'production',
        DATABASE_URL: 'file:./prod.db',
      })
    ).toThrow(/JWT_SECRET/i);
  });

  it('rejects development default JWT_SECRET values in production', () => {
    expect(() =>
      loadConfig({
        NODE_ENV: 'production',
        DATABASE_URL: 'file:./prod.db',
        JWT_SECRET: 'dev-jwt-secret-change-in-production',
      })
    ).toThrow(/JWT_SECRET/i);

    expect(() =>
      loadConfig({
        NODE_ENV: 'production',
        DATABASE_URL: 'file:./prod.db',
        JWT_SECRET: 'change-me-in-production',
      })
    ).toThrow(/JWT_SECRET/i);
  });

  it('rejects JWT_SECRET shorter than 32 characters in production', () => {
    expect(() =>
      loadConfig({
        NODE_ENV: 'production',
        DATABASE_URL: 'file:./prod.db',
        JWT_SECRET: 'too-short-secret-31-characters!',
      })
    ).toThrow(/JWT_SECRET/i);
  });

  it('accepts a 32+ character JWT_SECRET in production', () => {
    const validSecret = 'a'.repeat(32);
    const result = loadConfig({
      NODE_ENV: 'production',
      DATABASE_URL: 'file:./prod.db',
      JWT_SECRET: validSecret,
    });

    expect(result.nodeEnv).toBe('production');
    expect(result.jwtSecret).toBe(validSecret);
  });

  it('allows the fallback JWT_SECRET in development', () => {
    const result = loadConfig({
      NODE_ENV: 'development',
      DATABASE_URL: 'file:./dev.db',
    });

    expect(result.nodeEnv).toBe('development');
    expect(result.jwtSecret).toBeTruthy();
  });
});
