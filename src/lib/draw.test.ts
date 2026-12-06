import { describe, expect, it } from 'vitest';
import { makeDraw } from './draw';
import type { Person } from './types';

function makePeople(count: number): Person[] {
  return Array.from({ length: count }, (_, index) => ({ id: `p${index + 1}`, name: `Pessoa ${index + 1}` }));
}

describe('makeDraw', () => {
  it('never lets anyone draw themselves and uses every person once', () => {
    const people = makePeople(9);
    for (let round = 0; round < 300; round += 1) {
      const draw = makeDraw(people);
      expect(Object.keys(draw)).toHaveLength(people.length);
      expect(new Set(Object.values(draw)).size).toBe(people.length);
      for (const person of people) {
        expect(draw[person.id]).toBeDefined();
        expect(draw[person.id]).not.toBe(person.id);
      }
    }
  });

  it('works with only two people', () => {
    const people = makePeople(2);
    for (let round = 0; round < 50; round += 1) {
      const draw = makeDraw(people);
      expect(draw.p1).toBe('p2');
      expect(draw.p2).toBe('p1');
    }
  });

  it('rejects a list with fewer than two people or duplicate ids', () => {
    expect(() => makeDraw(makePeople(1))).toThrow();
    expect(() => makeDraw([{ id: 'a', name: 'A' }, { id: 'a', name: 'B' }])).toThrow();
  });
});
