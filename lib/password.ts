import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';

const HASH_PREFIX = 'scrypt';
const SALT_LENGTH = 16;
const KEY_LENGTH = 64;

function deriveKey(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, KEY_LENGTH, (error, key) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(key);
    });
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH);
  const key = await deriveKey(password, salt);
  return `${HASH_PREFIX}$${salt.toString('hex')}$${key.toString('hex')}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [scheme, saltHex, keyHex, ...extra] = storedHash.split('$');

  if (scheme === HASH_PREFIX) {
    if (
      extra.length > 0 ||
      !saltHex ||
      !keyHex ||
      !/^[0-9a-f]+$/i.test(saltHex) ||
      !/^[0-9a-f]+$/i.test(keyHex)
    ) {
      return false;
    }

    const salt = Buffer.from(saltHex, 'hex');
    const expectedKey = Buffer.from(keyHex, 'hex');
    if (salt.length !== SALT_LENGTH || expectedKey.length !== KEY_LENGTH) {
      return false;
    }

    const actualKey = await deriveKey(password, salt);
    return timingSafeEqual(actualKey, expectedKey);
  }

  // Existing accounts were stored as plain text; keep them able to sign in.
  const supplied = Buffer.from(password);
  const existing = Buffer.from(storedHash);
  return supplied.length === existing.length && timingSafeEqual(supplied, existing);
}
