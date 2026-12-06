import type { Draw, Group, LinkEntry, Person } from './types';
import { encodeToken } from './token';

/** Absolute site root, working from a subdirectory (GitHub Pages) or a domain. */
export function siteBase(): string {
  const url = new URL(window.location.href);
  url.hash = '';
  url.search = '';
  if (url.pathname.endsWith('/index.html')) {
    url.pathname = url.pathname.slice(0, -'index.html'.length);
  }
  if (!url.pathname.endsWith('/')) url.pathname += '/';
  return url.toString();
}

export function buildLink(group: Group, draw: Draw, people: readonly Person[]): Promise<LinkEntry> {
  const namesById = new Map(people.map((person) => [person.id, person.name]));
  return encodeToken({
    n: group.people.map((person) => person.name),
    d: group.people.map((person) => {
      const drawnId = draw[person.id];
      const drawnName = namesById.get(drawnId);
      if (!drawnName) throw new Error('Sorteio incompleto.');
      return drawnName;
    }),
  }).then((token) => ({
    key: group.key,
    people: group.people,
    url: `${siteBase()}#/c/${token}`,
  }));
}

export async function buildLinks(groups: readonly Group[], draw: Draw, people: readonly Person[]): Promise<LinkEntry[]> {
  return Promise.all(groups.map((group) => buildLink(group, draw, people)));
}

export function shareMessage(people: readonly Person[], url: string): string {
  const names = people.map((person) => person.name);
  const greeting =
    names.length > 1 ? `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}` : names[0];
  const intro =
    names.length > 1
      ? `Oi, ${greeting}! O cartão do amigo secreto de vocês está pronto. Cada um vira o seu:`
      : `Oi, ${greeting}! Seu cartão do amigo secreto está pronto. Toca no link e vira o cartão para ver quem você tirou:`;

  const farewell = names.length > 1 ? 'Guardem segredo!' : 'Guarde segredo!';
  return `🎁 *Amigo Secreto*\n\n${intro}\n${url}\n\n🤫 ${farewell}`;
}

export function whatsappUrl(people: readonly Person[], url: string): string {
  return `https://wa.me/?text=${encodeURIComponent(shareMessage(people, url))}`;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(area);
      return copied;
    } catch {
      return false;
    }
  }
}

export function allLinksText(entries: readonly LinkEntry[]): string {
  return entries.map((entry) => `${entry.people.map((person) => person.name).join(' & ')} — ${entry.url}`).join('\n');
}
