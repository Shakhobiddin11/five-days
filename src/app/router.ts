export type Route =
  'intro' | 'day' | 'release' | 'finale' | 'workflow' | 'stack';
export type RouteParams = { day?: number };
export type HashRoute = { route: Route; params: RouteParams; query: string };

export const runHashChange = 'five-days-run-hash-change';

/** Leave query fields opaque for the run codec to handle. */
export function parseHash(hash: string): HashRoute {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash;
  const split = raw.indexOf('?');
  const path = split < 0 ? raw : raw.slice(0, split);
  const query = split < 0 ? '' : raw.slice(split + 1);
  const day = /^\/day\/([1-5])$/.exec(path);
  if (day) return { route: 'day', params: { day: Number(day[1]) }, query };
  if (
    path === '/release' ||
    path === '/finale' ||
    path === '/workflow' ||
    path === '/stack'
  ) {
    return { route: path.slice(1) as Route, params: {}, query };
  }
  return { route: 'intro', params: {}, query };
}

export function buildHash(
  route: Route,
  params: RouteParams = {},
  query = '',
): string {
  let path = route === 'intro' ? '/' : `/${route}`;
  if (route === 'day') {
    path =
      Number.isInteger(params.day) && params.day! >= 1 && params.day! <= 5
        ? `/day/${params.day}`
        : '/';
  }
  return `#${path}${query ? `?${query}` : ''}`;
}
