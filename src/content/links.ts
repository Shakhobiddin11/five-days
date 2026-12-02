export type Links = {
  readonly github: string | null;
  readonly worklog: string | null;
  readonly site: string | null;
};
export const LINKS = {
  github: null,
  worklog: null,
  site: null,
} as const satisfies Links;
