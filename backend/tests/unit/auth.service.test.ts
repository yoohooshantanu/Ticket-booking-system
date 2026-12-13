import bcrypt from 'bcryptjs';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { config } from '../../src/config';
import { ConflictError, UnauthorizedError } from '../../src/errors';
import type { IUserRepository } from '../../src/repositories/user.repository';
import { AuthService } from '../../src/services/auth.service';
import { USER_ROLES } from '../../src/types';

function createMockUserRepository(): jest.Mocked<IUserRepository> {
  return {
    findByEmail: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
  };
}

describe('AuthService', () => {
  it('hashes the password with bcryptjs before persisting and returns public user without passwordHash', async () => {
    const userRepository = createMockUserRepository();
    const authService = new AuthService(userRepository);

    userRepository.findByEmail.mockResolvedValue(null);
    userRepository.create.mockImplementation(async (data) => ({
      id: 'user-1',
      name: data.name,
      email: data.email,
      passwordHash: data.passwordHash,
      role: data.role,
      createdAt: new Date(),
    }));

    const result = await authService.register({
      name: 'Alice',
      email: 'Alice@Example.com',
      password: 'PlaintextPassword123!',
    });

    expect(userRepository.findByEmail).toHaveBeenCalledWith('alice@example.com');
    expect(userRepository.create).toHaveBeenCalledTimes(1);

    const createPayload = userRepository.create.mock.calls[0][0];
    expect(createPayload.passwordHash).not.toBe('PlaintextPassword123!');
    await expect(
      bcrypt.compare('PlaintextPassword123!', createPayload.passwordHash)
    ).resolves.toBe(true);
    expect(createPayload.role).toBe(USER_ROLES.USER);
    expect(createPayload.email).toBe('alice@example.com');

    expect(result).toEqual({
      user: {
        id: 'user-1',
        name: 'Alice',
        email: 'alice@example.com',
        role: USER_ROLES.USER,
      },
    });
    expect(result.user).not.toHaveProperty('passwordHash');
  });

  it('throws ConflictError when registering an email that already exists', async () => {
    const userRepository = createMockUserRepository();
    const authService = new AuthService(userRepository);

    userRepository.findByEmail.mockResolvedValue({
      id: 'user-1',
      name: 'Alice',
      email: 'alice@example.com',
      passwordHash: 'hashed-pw',
      role: USER_ROLES.USER,
      createdAt: new Date(),
    });

    await expect(
      authService.register({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'PlaintextPassword123!',
      })
    ).rejects.toThrow(ConflictError);

    expect(userRepository.create).not.toHaveBeenCalled();
  });

  it('verifies credentials and issues a JWT containing { sub, role } with env expiry', async () => {
    const userRepository = createMockUserRepository();
    const authService = new AuthService(userRepository);
    const passwordHash = await bcrypt.hash('PlaintextPassword123!', 10);

    userRepository.findByEmail.mockResolvedValue({
      id: 'user-42',
      name: 'Alice',
      email: 'alice@example.com',
      passwordHash,
      role: USER_ROLES.USER,
      createdAt: new Date(),
    });

    const result = await authService.login({
      email: 'alice@example.com',
      password: 'PlaintextPassword123!',
    });

    expect(result.user).toEqual({
      id: 'user-42',
      name: 'Alice',
      email: 'alice@example.com',
      role: USER_ROLES.USER,
    });
    expect(result.user).not.toHaveProperty('passwordHash');

    const decoded = jwt.verify(result.token, config.jwtSecret) as JwtPayload;
    expect(decoded.sub).toBe('user-42');
    expect(decoded.role).toBe(USER_ROLES.USER);
    expect(decoded.exp).toEqual(expect.any(Number));
    expect(decoded.iat).toEqual(expect.any(Number));
    expect(decoded.exp! - decoded.iat!).toBe(3600);
  });

  it('throws UnauthorizedError with the same message for unknown email and wrong password', async () => {
    const userRepository = createMockUserRepository();
    const authService = new AuthService(userRepository);
    const passwordHash = await bcrypt.hash('PlaintextPassword123!', 10);

    userRepository.findByEmail.mockResolvedValueOnce(null).mockResolvedValueOnce({
      id: 'user-42',
      name: 'Alice',
      email: 'alice@example.com',
      passwordHash,
      role: USER_ROLES.USER,
      createdAt: new Date(),
    });

    let unknownEmailError: unknown;
    try {
      await authService.login({
        email: 'missing@example.com',
        password: 'PlaintextPassword123!',
      });
    } catch (error) {
      unknownEmailError = error;
    }

    let wrongPasswordError: unknown;
    try {
      await authService.login({
        email: 'alice@example.com',
        password: 'WrongPassword!',
      });
    } catch (error) {
      wrongPasswordError = error;
    }

    expect(unknownEmailError).toBeInstanceOf(UnauthorizedError);
    expect(wrongPasswordError).toBeInstanceOf(UnauthorizedError);
    expect((unknownEmailError as Error).message).toBe((wrongPasswordError as Error).message);
  });
});
