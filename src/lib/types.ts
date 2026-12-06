export type Person = {
  id: string;
  name: string;
};

/** A couple that receives one link with two flip cards. */
export type Couple = {
  id: string;
  a: string;
  b: string;
};

/** personId -> personId (who that person drew). */
export type Draw = Record<string, string>;

/** The encrypted content carried inside one secret link. */
export type CardPayload = {
  n: string[];
  d: string[];
};

export type Group = {
  key: string;
  people: Person[];
};

export type LinkEntry = {
  key: string;
  people: Person[];
  url: string;
};

export type SavedState = {
  version: 1;
  people: Person[];
  couples: Couple[];
  draw: Draw | null;
  updatedAt: number;
};
