import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'crypto';
import { promisify } from 'util';

const scrypt = promisify(scryptCallback);

const SCRYPT_PREFIX = 'scrypt:';
const SCRYPT_KEY_LENGTH = 32;

type Argon2Module = {
  hash: (password: string) => Promise<string>;
  verify: (hash: string, password: string) => Promise<boolean>;
};

let cachedArgon2: Argon2Module | null = null;
let attemptedArgon2 = false;

const loadArgon2 = async () => {
  if (attemptedArgon2) {
    return cachedArgon2;
  }

  attemptedArgon2 = true;
  try {
    const module = await import('argon2');
    const resolved = (module as unknown as { default?: Argon2Module })?.default;
    cachedArgon2 = resolved ?? ((module as unknown as Argon2Module) ?? null);
  } catch (error) {
    console.warn('[passwordHasher] argon2 bindings unavailable, falling back to scrypt.', error instanceof Error ? error.message : error);
    cachedArgon2 = null;
  }

  return cachedArgon2;
};

const scryptHash = async (password: string, salt?: string) => {
  const effectiveSalt = salt ?? randomBytes(16).toString('hex');
  const derived = (await scrypt(password, effectiveSalt, SCRYPT_KEY_LENGTH)) as Buffer;
  return {
    salt: effectiveSalt,
    hash: derived.toString('hex'),
  };
};

export const hashPassword = async (password: string) => {
  const argon2 = await loadArgon2();
  if (argon2) {
    return argon2.hash(password);
  }

  const { salt, hash } = await scryptHash(password);
  return `${SCRYPT_PREFIX}${salt}:${hash}`;
};

export const verifyPassword = async (
  storedHash: string | undefined | null,
  candidate: string,
  fallbackPlain?: string,
) => {
  if (storedHash) {
    const argon2 = await loadArgon2();
    if (argon2 && !storedHash.startsWith(SCRYPT_PREFIX)) {
      try {
        return await argon2.verify(storedHash, candidate);
      } catch (error) {
        console.warn('[passwordHasher] argon2 verification failed, trying fallback.', error instanceof Error ? error.message : error);
      }
    }

    if (storedHash.startsWith(SCRYPT_PREFIX)) {
      const [, salt, expectedHex] = storedHash.split(':');
      if (!salt || !expectedHex) {
        return false;
      }
      const { hash } = await scryptHash(candidate, salt);
      const actual = Buffer.from(hash, 'hex');
      const expected = Buffer.from(expectedHex, 'hex');
      if (actual.length !== expected.length) {
        return false;
      }
      return timingSafeEqual(actual, expected);
    }
  }

  if (fallbackPlain !== undefined && fallbackPlain !== null) {
    return fallbackPlain === candidate;
  }

  return false;
};
