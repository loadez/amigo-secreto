import type { Draw, Person } from './types';

function randomInt(maxExclusive: number): number {
  if (maxExclusive <= 0) return 0;
  const limit = Math.floor(0x1_0000_0000 / maxExclusive) * maxExclusive;
  const buffer = new Uint32Array(1);
  let value = 0;
  do {
    crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);
  return value % maxExclusive;
}

export function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * A derangement: everybody gives to somebody else. Partners may draw each
 * other — only drawing yourself is forbidden.
 */
export function makeDraw(people: readonly Person[]): Draw {
  if (people.length < 2) throw new Error('É preciso pelo menos duas pessoas para sortear.');
  const ids = people.map((person) => person.id);
  if (new Set(ids).size !== ids.length) throw new Error('Há pessoas repetidas no sorteio.');

  for (let attempt = 0; attempt < 600; attempt += 1) {
    const recipients = shuffle(ids);
    if (recipients.every((recipient, index) => recipient !== ids[index])) {
      return Object.fromEntries(ids.map((id, index) => [id, recipients[index]]));
    }
  }

  // A cyclic shift is always a derangement. This is only a safety net.
  const offset = randomInt(ids.length - 1) + 1;
  return Object.fromEntries(ids.map((id, index) => [id, ids[(index + offset) % ids.length]]));
}

export function isDrawComplete(draw: Draw, people: readonly Person[]): boolean {
  const ids = people.map((person) => person.id);
  const drawn = ids.map((id) => draw[id]);
  if (ids.some((id) => !drawn.includes(id))) return false;
  if (new Set(drawn).size !== ids.length) return false;
  return ids.every((id) => draw[id] && draw[id] !== id);
}
