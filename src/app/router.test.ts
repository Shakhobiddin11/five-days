import { describe, expect, it } from 'vitest';
import { buildHash, parseHash, type Route, type RouteParams } from './router';

const routes: [string, Route, RouteParams][] = [
  ['#/', 'intro', {}],
  ...[1, 2, 3, 4, 5].map((day): [string, Route, RouteParams] => [
    `#/day/${day}`,
    'day',
    { day },
  ]),
  ['#/release', 'release', {}],
  ['#/finale', 'finale', {}],
  ['#/workflow', 'workflow', {}],
  ['#/stack', 'stack', {}],
];

describe('hash routing', () => {
  it.each(routes)('parses and builds %s', (hash, route, params) => {
    expect(parseHash(hash)).toEqual({ route, params, query: '' });
    expect(buildHash(route, params)).toBe(hash);
  });
  it.each([
    '',
    '#',
    '#/missing',
    '#/day/0',
    '#/day/6',
    '#/day/-1',
    '#/day/1.5',
    '#/day/01',
    '#/day/NaN',
    '#/day/1/',
    '#/day/1/extra',
    '#/day/%31',
    '#/Day/1',
    '#//stack',
    '#/stack/',
  ])('falls back for %s', (hash) => {
    expect(parseHash(hash).route).toBe('intro');
  });
  it.each(routes)(
    'round-trips an opaque query on %s',
    (hash, route, params) => {
      const query = 'run=v1.A%2Fb+%25%zz&x=a%20b&x=%2f&empty=&raw=?';
      expect(parseHash(`${hash}?${query}`)).toEqual({ route, params, query });
      expect(buildHash(route, params, query)).toBe(`${hash}?${query}`);
    },
  );
  it('keeps queries on an unknown route', () => {
    expect(parseHash('#/unknown?run=%invalid')).toEqual({
      route: 'intro',
      params: {},
      query: 'run=%invalid',
    });
  });
  it.each([undefined, 0, 6, 1.5, NaN])(
    'builds intro for invalid day %s',
    (day) => {
      expect(buildHash('day', { day }, 'run=opaque')).toBe('#/?run=opaque');
    },
  );
});
