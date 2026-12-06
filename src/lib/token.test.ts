import { describe, expect, it } from 'vitest';
import { decodeToken, encodeToken } from './token';

describe('card token', () => {
  it('round-trips the payload and keeps names out of plain sight', async () => {
    const payload = { n: ['Pessoa Um', 'Pessoa Dois'], d: ['Pessoa Três', 'Pessoa Quatro'] };
    const token = await encodeToken(payload);
    expect(token).not.toContain('Pessoa');
    expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
    await expect(decodeToken(token)).resolves.toEqual(payload);
  });

  it('handles accented text', async () => {
    const payload = { n: ['Ação'], d: ['Coração'] };
    const token = await encodeToken(payload);
    await expect(decodeToken(token)).resolves.toEqual(payload);
  });

  it('is stable for the same card', async () => {
    const payload = { n: ['Pessoa A'], d: ['Pessoa B'] };
    const first = await encodeToken(payload);
    const second = await encodeToken(payload);
    expect(second).toBe(first);
  });

  it('rejects modified, truncated and malformed tokens', async () => {
    const token = await encodeToken({ n: ['Pessoa A'], d: ['Pessoa B'] });
    const modified = `${token.slice(0, 20)}${token[20] === 'A' ? 'B' : 'A'}${token.slice(21)}`;
    await expect(decodeToken(modified)).resolves.toBeNull();
    await expect(decodeToken(token.slice(0, 30))).resolves.toBeNull();
    await expect(decodeToken('não-é-um-token')).resolves.toBeNull();
    await expect(decodeToken('')).resolves.toBeNull();
  });

  it('refuses to seal a card where someone drew themselves', async () => {
    await expect(encodeToken({ n: ['Pessoa A'], d: ['Pessoa A'] })).rejects.toThrow();
  });
});
