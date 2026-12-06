import type { CardPayload } from './types';

const VERSION = 1;
const IV_BYTES = 12;
// The key lives in the app so the page can open a card offline, with no server.
// It keeps names out of plain sight in the URL and makes tokens tamper-proof.
// It is obfuscation, not access control: whoever holds a link can open its card.
const KEY_MATERIAL = 'amigo-secreto::cartao::v1::f7d2c9a1b6e84e0d';
const AAD = new TextEncoder().encode('amigo-secreto/card/v1');

const encoder = new TextEncoder();
const decoder = new TextDecoder();

let keyPromise: Promise<CryptoKey> | null = null;

function getKey(): Promise<CryptoKey> {
  if (!keyPromise) {
    keyPromise = (async () => {
      const digest = await crypto.subtle.digest('SHA-256', encoder.encode(KEY_MATERIAL));
      return crypto.subtle.importKey('raw', digest, 'AES-GCM', false, ['encrypt', 'decrypt']);
    })();
  }
  return keyPromise;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(value: string): Uint8Array {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (value.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export async function encodeToken(payload: CardPayload): Promise<string> {
  if (!isPayload(payload)) throw new Error('Cartão inválido.');
  const json = JSON.stringify(payload);
  const plaintext = encoder.encode(json);
  // A deterministic IV keeps a group's link stable across reloads. It is safe
  // here because the IV is a hash of the (unique) payload and the key is local.
  const ivDigest = await crypto.subtle.digest('SHA-256', encoder.encode(`amigo-secreto/iv/v1|${json}`));
  const iv = new Uint8Array(ivDigest).slice(0, IV_BYTES);
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: AAD },
    await getKey(),
    plaintext,
  );
  const bytes = new Uint8Array(1 + IV_BYTES + ciphertext.byteLength);
  bytes[0] = VERSION;
  bytes.set(iv, 1);
  bytes.set(new Uint8Array(ciphertext), 1 + IV_BYTES);
  return toBase64Url(bytes);
}

function isName(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= 80;
}

function isPayload(value: unknown): value is CardPayload {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<CardPayload>;
  if (!Array.isArray(candidate.n) || !Array.isArray(candidate.d)) return false;
  if (candidate.n.length < 1 || candidate.n.length > 2) return false;
  if (candidate.n.length !== candidate.d.length) return false;
  if (!candidate.n.every(isName) || !candidate.d.every(isName)) return false;
  if (new Set(candidate.n).size !== candidate.n.length) return false;
  if (new Set(candidate.d).size !== candidate.d.length) return false;
  return candidate.n.every((name, index) => name !== candidate.d![index]);
}

export async function decodeToken(token: string): Promise<CardPayload | null> {
  if (!/^[A-Za-z0-9_-]{40,2000}$/.test(token)) return null;
  try {
    const bytes = fromBase64Url(token);
    if (bytes[0] !== VERSION || bytes.length <= 1 + IV_BYTES) return null;
    const iv = bytes.slice(1, 1 + IV_BYTES);
    const ciphertext = bytes.slice(1 + IV_BYTES);
    const plaintext = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv, additionalData: AAD },
      await getKey(),
      ciphertext,
    );
    const parsed: unknown = JSON.parse(decoder.decode(plaintext));
    return isPayload(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
