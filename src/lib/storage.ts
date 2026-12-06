import type { Couple, Draw, Person, SavedState } from './types';

const STORAGE_KEY = 'amigo-secreto:estado:v2';
const LEGACY_KEYS = ['amigo-secreto:estado:v1', 'amigo-secreto:rascunho:v1'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isPerson(value: unknown): value is Person {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    value.name.trim().length > 0 &&
    value.name.length <= 80
  );
}

function sanitize(people: Person[], couples: Couple[], rawDraw: unknown): SavedState | null {
  const ids = new Set(people.map((person) => person.id));
  if (ids.size !== people.length) return null;

  const used = new Set<string>();
  const validCouples = couples.filter((couple) => {
    if (!ids.has(couple.a) || !ids.has(couple.b)) return false;
    if (couple.a === couple.b) return false;
    if (used.has(couple.a) || used.has(couple.b)) return false;
    used.add(couple.a);
    used.add(couple.b);
    return true;
  });

  let draw: Draw | null = null;
  if (isRecord(rawDraw)) {
    const entries = Object.entries(rawDraw);
    const values = entries.map(([, value]) => value);
    const complete =
      entries.length === people.length &&
      entries.every(([id, value]) => ids.has(id) && typeof value === 'string' && ids.has(value) && value !== id) &&
      new Set(values).size === people.length;
    if (complete) draw = Object.fromEntries(entries) as Draw;
  }

  return {
    version: 1,
    people,
    couples: validCouples,
    draw,
    updatedAt: Date.now(),
  };
}

export function loadState(): SavedState | null {
  try {
    // The first version shipped with a family preset. Remove it so no personal
    // name survives in a browser that opened that version.
    for (const key of LEGACY_KEYS) localStorage.removeItem(key);
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || !Array.isArray(parsed.people) || !Array.isArray(parsed.couples)) return null;
    if (!parsed.people.every(isPerson)) return null;
    const people: Person[] = parsed.people;
    const couples = parsed.couples
      .filter(
        (couple): couple is Couple =>
          isRecord(couple) && typeof couple.id === 'string' && typeof couple.a === 'string' && typeof couple.b === 'string',
      )
      .map((couple) => ({ id: couple.id, a: couple.a, b: couple.b }));
    return sanitize(people, couples, parsed.draw);
  } catch {
    return null;
  }
}

export function saveState(state: Omit<SavedState, 'version' | 'updatedAt'>): void {
  try {
    const payload: SavedState = {
      version: 1,
      people: state.people,
      couples: state.couples,
      draw: state.draw,
      updatedAt: Date.now(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Private browsing can refuse storage; the app still works for this session.
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
