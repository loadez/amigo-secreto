import { describe, expect, it } from 'vitest';
import { buildGroups, initials } from './groups';
import type { Couple, Person } from './types';

const people: Person[] = [
  { id: '1', name: 'Pessoa A' },
  { id: '2', name: 'Pessoa B' },
  { id: '3', name: 'Pessoa C' },
  { id: '4', name: 'Pessoa D' },
  { id: '5', name: 'Pessoa E' },
];

describe('buildGroups', () => {
  it('groups a joined couple and keeps everyone else alone', () => {
    const couples: Couple[] = [{ id: 'c1', a: '1', b: '2' }];
    const groups = buildGroups(people, couples);
    expect(groups).toHaveLength(4);
    expect(groups[0].people.map((person) => person.name)).toEqual(['Pessoa A', 'Pessoa B']);
    expect(groups.slice(1).every((group) => group.people.length === 1)).toBe(true);
  });

  it('ignores a couple that points at a missing person', () => {
    const couples: Couple[] = [{ id: 'c1', a: '1', b: 'missing' }];
    const groups = buildGroups(people, couples);
    expect(groups).toHaveLength(5);
    expect(groups.every((group) => group.people.length === 1)).toBe(true);
  });

  it('builds short initials for avatars', () => {
    expect(initials('Pessoa A')).toBe('PA');
    expect(initials('Pessoa')).toBe('PE');
    expect(initials('  ')).toBe('?');
  });
});
