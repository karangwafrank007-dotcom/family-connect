import { EncryptedBlob } from '../types';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function normalizeSecretCode(code: string): string {
  return code.trim().toUpperCase().replace(/\s+/g, '');
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(base64);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function sha256Hex(input: string): Promise<string> {
  const data = encoder.encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Deterministic family room ID in Firestore derived from the secret code.
 * Outsiders without the secret code cannot guess the path or decrypt any field.
 */
export async function deriveFamilyId(secretCode: string): Promise<string> {
  const norm = normalizeSecretCode(secretCode);
  const hex = await sha256Hex(`umuryango-family-id-v1:${norm}`);
  return `fam_${hex.slice(0, 24)}`;
}

/**
 * Deterministic private Jitsi Meet room name derived from the secret code.
 */
export async function deriveJitsiRoomId(secretCode: string): Promise<string> {
  const norm = normalizeSecretCode(secretCode);
  const hex = await sha256Hex(`umuryango-jitsi-v1:${norm}`);
  return `UmuryangoConnect-${hex.slice(0, 16)}`;
}

const keyCache = new Map<string, CryptoKey>();

/**
 * Derives a 256-bit AES-GCM CryptoKey from the Family Secret Code using PBKDF2-SHA256.
 */
export async function deriveAesKey(secretCode: string): Promise<CryptoKey> {
  const norm = normalizeSecretCode(secretCode);
  const cached = keyCache.get(norm);
  if (cached) return cached;

  const saltHex = await sha256Hex(`umuryango-aes-salt-v1:${norm}`);
  const saltBytes = encoder.encode(saltHex.slice(0, 32));

  const baseKey = await crypto.subtle.importKey(
    'raw',
    encoder.encode(norm),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  const aesKey = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: 100000,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );

  keyCache.set(norm, aesKey);
  return aesKey;
}

export async function encryptJson<T>(data: T, key: CryptoKey): Promise<EncryptedBlob> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const plainBytes = encoder.encode(JSON.stringify(data));
  const cipherBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    plainBytes
  );
  return {
    v: 1,
    iv: bytesToBase64(iv),
    ct: bytesToBase64(new Uint8Array(cipherBuffer)),
  };
}

export async function decryptJson<T>(blob: EncryptedBlob | null | undefined, key: CryptoKey): Promise<T | null> {
  if (!blob || !blob.iv || !blob.ct) return null;
  try {
    const iv = base64ToBytes(blob.iv);
    const ct = base64ToBytes(blob.ct);
    const plainBuffer = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      ct
    );
    return JSON.parse(decoder.decode(plainBuffer)) as T;
  } catch {
    return null;
  }
}

export function clearKeyCache(): void {
  keyCache.clear();
}

export function isEncryptedBlob(val: unknown): val is EncryptedBlob {
  if (!val || typeof val !== 'object') return false;
  const o = val as Record<string, unknown>;
  return o.v === 1 && typeof o.iv === 'string' && typeof o.ct === 'string';
}
