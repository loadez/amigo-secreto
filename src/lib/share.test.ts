import { describe, expect, it } from 'vitest';
import { allLinksText, shareMessage, whatsappUrl } from './links';
import type { LinkEntry } from './types';

const people = [
  { id: 'a', name: 'Pessoa A' },
  { id: 'b', name: 'Pessoa B' },
];

describe('share helpers', () => {
  it('writes a warm Portuguese message with the link on its own line', () => {
    const message = shareMessage(people, 'https://example.com/#/c/token');
    expect(message).toContain('Oi, Pessoa A e Pessoa B!');
    expect(message).toContain('vocês');
    expect(message).toContain('\nhttps://example.com/#/c/token\n');
    expect(message).toContain('Guardem segredo!');
  });

  it('uses singular wording for one person', () => {
    const message = shareMessage([people[0]], 'https://example.com/#/c/token');
    expect(message).toContain('Oi, Pessoa A!');
    expect(message).toContain('você tirou');
    expect(message).toContain('Guarde segredo!');
  });

  it('builds a wa.me URL that can be opened on phone or desktop', () => {
    const href = whatsappUrl(people, 'https://example.com/#/c/token');
    expect(href.startsWith('https://wa.me/?text=')).toBe(true);
    expect(decodeURIComponent(href)).toContain('https://example.com/#/c/token');
  });

  it('lists every link for the organizer', () => {
    const entries: LinkEntry[] = [
      { key: 'a', people: [people[0]], url: 'https://example.com/#/c/a' },
      { key: 'b', people: [people[1]], url: 'https://example.com/#/c/b' },
    ];
    expect(allLinksText(entries)).toBe(
      'Pessoa A — https://example.com/#/c/a\nPessoa B — https://example.com/#/c/b',
    );
  });
});
