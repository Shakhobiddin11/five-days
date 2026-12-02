export type Links = {
  readonly github: string | null;
  readonly worklog: string | null;
  readonly site: string | null;
};
export const LINKS = {
  github: 'https://github.com/Shakhobiddin11/five-days',
  worklog:
    'https://github.com/Shakhobiddin11/five-days/blob/main/AI_WORKLOG.md',
  site: 'https://five-days-rho.vercel.app',
} as const satisfies Links;
