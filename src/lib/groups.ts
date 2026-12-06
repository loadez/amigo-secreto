import type { Couple, Group, Person } from './types';

/** One link per person, or one link per couple that was joined together. */
export function buildGroups(people: readonly Person[], couples: readonly Couple[]): Group[] {
  const peopleById = new Map(people.map((person) => [person.id, person]));
  const partnerOf = new Map<string, Couple>();

  for (const couple of couples) {
    if (couple.a === couple.b) continue;
    if (!peopleById.has(couple.a) || !peopleById.has(couple.b)) continue;
    if (partnerOf.has(couple.a) || partnerOf.has(couple.b)) continue;
    partnerOf.set(couple.a, couple);
    partnerOf.set(couple.b, couple);
  }

  const used = new Set<string>();
  const groups: Group[] = [];

  for (const person of people) {
    if (used.has(person.id)) continue;

    const couple = partnerOf.get(person.id);
    if (couple) {
      const partnerId = couple.a === person.id ? couple.b : couple.a;
      const partner = peopleById.get(partnerId);
      if (partner) {
        groups.push({ key: `couple:${couple.id}`, people: [person, partner] });
        used.add(person.id);
        used.add(partner.id);
        continue;
      }
    }

    groups.push({ key: `person:${person.id}`, people: [person] });
    used.add(person.id);
  }

  return groups;
}

export function groupLabel(people: readonly Person[]): string {
  return people.map((person) => person.name).join(' & ');
}

export function joinNamesPtBr(people: readonly Person[]): string {
  const names = people.map((person) => person.name);
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}`;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
