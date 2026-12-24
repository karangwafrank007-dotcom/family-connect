import { EncryptedBlob } from '../types';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function normalizeSpaceName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function normalizeSecretCode(code: string): string {
  return code.trim().toUpperCase().replace(/\s+/g, '');
}

function buildSpaceMaterial(spaceName: string, spacePassword: string): string {
  const normName = normalizeSpaceName(spaceName);
  const normPass = normalizeSecretCode(spacePassword);
  return `${normName}::${normPass}`;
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
 * Deterministic isolated Space ID in Firestore derived from SpaceName + SpacePassword.
 * Outsiders without both values cannot guess the path or decrypt any field.
 */
export async function deriveFamilyId(spaceName: string, spacePassword: string): Promise<string> {
  const mat = buildSpaceMaterial(spaceName, spacePassword);
  const hex = await sha256Hex(`umuryango-space-id-v2:${mat}`);
  return `fam_${hex.slice(0, 24)}`;
}

/**
 * Deterministic private Jitsi Meet room name derived from SpaceName + SpacePassword.
 */
export async function deriveJitsiRoomId(spaceName: string, spacePassword: string): Promise<string> {
  const mat = buildSpaceMaterial(spaceName, spacePassword);
  const hex = await sha256Hex(`umuryango-space-jitsi-v2:${mat}`);
  return `UmuryangoSpace-${hex.slice(0, 16)}`;
}

const keyCache = new Map<string, CryptoKey>();

/**
 * Derives a 256-bit AES-GCM CryptoKey from SpaceName + SpacePassword using PBKDF2-SHA256.
 */
export async function deriveAesKey(spaceName: string, spacePassword: string): Promise<CryptoKey> {
  const mat = buildSpaceMaterial(spaceName, spacePassword);
  const cached = keyCache.get(mat);
  if (cached) return cached;

  const saltHex = await sha256Hex(`umuryango-space-salt-v2:${mat}`);
  const saltBytes = encoder.encode(saltHex.slice(0, 32));

  const baseKey = await crypto.subtle.importKey(
    'raw',
    encoder.encode(mat),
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

  keyCache.set(mat, aesKey);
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

const PUBLIC_FALLBACK_URL = 'https://karangwafrank007-dotcom.github.io/family-connect/';

/**
 * Generates a 1-click Magic Invite Link (?space=...&pass=...) that auto-fills
 * the Space Name & Password on any phone or browser.
 */
export function buildMagicInviteLink(spaceName: string, spacePassword: string): string {
  const isNativeOrLocalhostFile =
    typeof window === 'undefined' ||
    window.location.protocol === 'capacitor:' ||
    window.location.protocol === 'file:' ||
    (window.location.hostname === 'localhost' && !window.location.port);

  const base = isNativeOrLocalhostFile
    ? PUBLIC_FALLBACK_URL
    : `${window.location.origin}${window.location.pathname}`;

  const params = new URLSearchParams({
    space: spaceName.trim(),
    pass: spacePassword.trim(),
  });
  return `${base}?${params.toString()}`;
}

export function parseMagicInviteParams(): { space?: string; pass?: string } {
  if (typeof window === 'undefined') return {};
  try {
    const qs = new URLSearchParams(window.location.search);
    const space = qs.get('space')?.trim() || undefined;
    const pass = qs.get('pass')?.trim() || undefined;
    if (space || pass) return { space, pass };

    // Also support hash-based query params just in case
    if (window.location.hash.includes('?')) {
      const hashQs = new URLSearchParams(window.location.hash.split('?')[1]);
      return {
        space: hashQs.get('space')?.trim() || undefined,
        pass: hashQs.get('pass')?.trim() || undefined,
      };
    }
  } catch {
    // ignore
  }
  return {};
}

export function clearMagicInviteParams(): void {
  if (typeof window === 'undefined') return;
  try {
    if (window.location.search) {
      window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
    }
  } catch {
    // ignore
  }
}
