import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from 'react';
import type { LayerId } from '../../engine/types';
import { PROOF_DEMO as COPY } from '../story/four.ru';
import styles from './four.module.css';

/**
 * P7.7: what a layer changes, shown rather than told.
 *
 * Design, mobile and accessibility read their numbers from the two
 * previews of the comparison below (computed styles and widths), so they
 * can never drift from what is on screen. Motion and tests are small
 * demonstrations of their own; the tests one is labelled a simulation.
 */
export function LayerProof({
  layer,
  show,
  where,
}: {
  layer: LayerId;
  /** The side on screen when the comparison shows one page at a time. */
  show: 'before' | 'after';
  /** Where the comparison is and which device it shows: a change moves or
   * re-renders the previews, so everything is measured again. */
  where: string;
}) {
  // The comparison is rendered once: in the side panel, or in this row on
  // phones. Either way it is the page's only [data-compare]; it is looked up
  // at measuring time, after both have been committed.
  const compare = {
    get current() {
      return document.querySelector<HTMLElement>('[data-compare]');
    },
  };
  return (
    <section className={styles.proof} aria-label={COPY.label}>
      {layer === 'design' && <DesignProof compare={compare} where={where} />}
      {layer === 'motion' && <MotionProof />}
      {layer === 'mobile' && (
        <MobileProof compare={compare} show={show} where={where} />
      )}
      {layer === 'a11y' && <A11yProof compare={compare} where={where} />}
      {layer === 'tests' && <TestsProof />}
    </section>
  );
}

/* ---------- Measuring the previews ---------- */

function previews(compare: RefObject<HTMLElement | null>) {
  const all = compare.current?.querySelectorAll<HTMLElement>('[data-preview]');
  return { before: all?.[0], after: all?.[1] };
}

/** Re-measure after layout, and whenever the previews resize or restyle. */
function useMeasure<T>(
  compare: RefObject<HTMLElement | null>,
  read: () => T,
  deps: readonly unknown[],
) {
  const [value, setValue] = useState<T>();
  const reader = useRef(read);
  useLayoutEffect(() => {
    reader.current = read;
  });
  useLayoutEffect(() => {
    const update = () => setValue(reader.current());
    update();
    const root = compare.current;
    if (!root || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(update);
    observer.observe(root);
    // Fonts arrive late: their metrics change the measured widths.
    void document.fonts?.ready.then(update);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return value;
}

const px = (value: number) => `${Math.round(value)} px`;

function family(css: string) {
  const first = css.split(',')[0]!.replace(/["']/g, '').trim();
  if (/mono/i.test(first)) return 'моно';
  return first.replace(/ Variable$/, '');
}

/* ---------- Design system: the roles of the text ---------- */

const ROLE_SELECTOR = {
  kicker: '.preview-kicker',
  title: '.preview-hero h2',
  lead: '.preview-hero-lead',
  secondary: '.preview-secondary',
} as const;

interface Role {
  family: string;
  size: number;
  weight: number;
  color: string;
}

function readRoles(preview?: HTMLElement) {
  if (!preview) return undefined;
  const roles = {} as Record<keyof typeof ROLE_SELECTOR, Role | undefined>;
  for (const [key, selector] of Object.entries(ROLE_SELECTOR)) {
    const element = preview.querySelector(selector);
    if (!element) continue;
    const style = getComputedStyle(element);
    roles[key as keyof typeof ROLE_SELECTOR] = {
      family: family(style.fontFamily),
      size: parseFloat(style.fontSize),
      weight: Number(style.fontWeight),
      color: style.color,
    };
  }
  return roles;
}

const sameRole = (a?: Role, b?: Role) =>
  !!a &&
  !!b &&
  a.family === b.family &&
  a.size === b.size &&
  a.color === b.color;

function DesignProof({
  compare,
  where,
}: {
  compare: RefObject<HTMLElement | null>;
  where: string;
}) {
  const roles = useMeasure(compare, () => {
    const { before, after } = previews(compare);
    return { before: readRoles(before), after: readRoles(after) };
  }, [where]);
  const flat =
    roles?.before && sameRole(roles.before.kicker, roles.before.lead);
  return (
    <>
      <p className={styles.proofCaption}>{COPY.design.caption}</p>
      <table className={styles.roles}>
        <thead>
          <tr>
            <th scope="col">
              <span className={styles.visuallyHidden}>Роль</span>
            </th>
            <th scope="col">{COPY.before}</th>
            <th scope="col">{COPY.after}</th>
          </tr>
        </thead>
        <tbody>
          {COPY.design.roles.map(([key, label]) => (
            <tr key={key}>
              <th scope="row">{label}</th>
              {(['before', 'after'] as const).map((side) => {
                const role = roles?.[side]?.[key];
                return (
                  <td key={side} data-side={side}>
                    {role ? (
                      <>
                        <span
                          className={styles.swatch}
                          style={{ background: role.color }}
                          aria-hidden="true"
                        />
                        {role.family} · {px(role.size)}
                        {role.weight >= 600 ? ' · жирный' : ''}
                      </>
                    ) : (
                      '—'
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.proofVerdict}>
        {flat ? `${COPY.design.same} ` : ''}
        {COPY.design.system}
      </p>
    </>
  );
}

/* ---------- Mobile: does the page fit the phone? ---------- */

function MobileProof({
  compare,
  show,
  where,
}: {
  compare: RefObject<HTMLElement | null>;
  show: 'before' | 'after';
  where: string;
}) {
  // One page may be switched off on a narrow screen: keep the last width
  // each side showed rather than reading a hidden page as zero.
  const seen = useRef<{
    before?: [number, number];
    after?: [number, number];
  }>({});
  const widths = useMeasure(compare, () => {
    const { before, after } = previews(compare);
    for (const [side, page] of [
      ['before', before],
      ['after', after],
    ] as const)
      if (page && page.clientWidth > 0)
        seen.current[side] = [page.scrollWidth, page.clientWidth];
    return { ...seen.current };
  }, [show, where]);
  const line = (side: 'before' | 'after') => {
    const w = widths?.[side];
    if (!w) return '…';
    const [page, screen] = w;
    return page > screen + 1
      ? COPY.mobile.overflow(px(page), px(screen), px(page - screen))
      : COPY.mobile.fits(px(page));
  };
  return (
    <>
      <p className={styles.proofCaption}>{COPY.mobile.caption}</p>
      <dl className={styles.proofPair}>
        <div data-side="before">
          <dt>{COPY.before}</dt>
          <dd>{line('before')}</dd>
        </div>
        <div data-side="after">
          <dt>{COPY.after}</dt>
          <dd>{line('after')}</dd>
        </div>
      </dl>
      <p className={styles.proofVerdict}>{COPY.mobile.note}</p>
    </>
  );
}

/* ---------- Accessibility: contrast and focus ---------- */

function channel(c: number) {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function rgb(css: string) {
  const [r = 0, g = 0, b = 0, a = 1] = (css.match(/[\d.]+/g) ?? []).map(Number);
  return { r, g, b, a };
}

const luminance = ({ r, g, b }: { r: number; g: number; b: number }) =>
  0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);

function contrast(preview?: HTMLElement) {
  const text = preview?.querySelector('.preview-secondary');
  if (!text) return undefined;
  let host: Element | null = text;
  let background = 'rgba(0, 0, 0, 0)';
  while (
    host &&
    rgb((background = getComputedStyle(host).backgroundColor)).a === 0
  )
    host = host.parentElement;
  const a = luminance(rgb(getComputedStyle(text).color));
  const b = luminance(rgb(host ? background : 'rgb(255,255,255)'));
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const ratio = (value: number) =>
  new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 }).format(value);

function A11yProof({
  compare,
  where,
}: {
  compare: RefObject<HTMLElement | null>;
  where: string;
}) {
  const [ring, setRing] = useState(false);
  const values = useMeasure(compare, () => {
    const { before, after } = previews(compare);
    return { before: contrast(before), after: contrast(after) };
  }, [where]);
  return (
    <>
      <p className={styles.proofCaption}>{COPY.a11y.caption}</p>
      <dl className={styles.proofPair}>
        {(['before', 'after'] as const).map((side) => {
          const value = values?.[side];
          return (
            <div
              key={side}
              data-side={side}
              data-ok={value ? value >= 4.5 : undefined}
            >
              <dt>{side === 'before' ? COPY.before : COPY.after}</dt>
              <dd>
                {value ? COPY.a11y.ratio(ratio(value), value >= 4.5) : '…'}
              </dd>
            </div>
          );
        })}
      </dl>
      <p className={styles.proofCaption}>{COPY.a11y.focusCaption}</p>
      <div className={styles.focusDemo} data-ring={ring}>
        {(['before', 'after'] as const).map((side) => (
          <div key={side} data-side={side}>
            <span className={styles.focusLabel}>
              {side === 'before' ? COPY.before : COPY.after} ·{' '}
              {side === 'before' ? COPY.a11y.noRing : COPY.a11y.ring}
            </span>
            <span className={styles.focusSample} aria-hidden="true">
              {COPY.a11y.sample}
            </span>
          </div>
        ))}
        <button
          type="button"
          className={styles.tool}
          aria-pressed={ring}
          onClick={() => setRing((on) => !on)}
        >
          {ring ? COPY.a11y.hideFocus : COPY.a11y.showFocus}
        </button>
      </div>
    </>
  );
}

/* ---------- Motion: abrupt vs purposeful, felt ---------- */

const REDUCE = '(prefers-reduced-motion: reduce)';
function subscribeReduce(change: () => void) {
  const query = window.matchMedia(REDUCE);
  query.addEventListener('change', change);
  return () => query.removeEventListener('change', change);
}
const prefersReduced = () => window.matchMedia(REDUCE).matches;

function MotionProof() {
  const reduced = useSyncExternalStore(
    subscribeReduce,
    prefersReduced,
    () => false,
  );
  const [count, setCount] = useState(2);
  const full = count >= 5;
  const items = Array.from({ length: count }, (_, i) => i + 1);
  return (
    <>
      <p className={styles.proofCaption}>{COPY.motion.caption}</p>
      <div className={styles.motionDemo}>
        {(['before', 'after'] as const).map((side) => (
          <div key={side} data-side={side}>
            <p className={styles.focusLabel}>
              {side === 'before' ? COPY.motion.abrupt : COPY.motion.smooth}
            </p>
            <ol aria-hidden="true">
              {items.map((n) => (
                <li
                  key={n}
                  data-new={n === count && count > 2 ? '' : undefined}
                >
                  {COPY.motion.item(n)}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      <div className={styles.proofActions}>
        <button
          type="button"
          className={styles.tool}
          onClick={() => setCount((n) => (full ? 2 : n + 1))}
        >
          {full ? COPY.motion.reset : COPY.motion.run}
        </button>
        <span className={styles.proofSim}>{COPY.motion.sim}</span>
      </div>
      {reduced && <p className={styles.proofVerdict}>{COPY.motion.reduced}</p>}
    </>
  );
}

/* ---------- Tests: a regression caught before release (simulation) ---------- */

type Run = { step: number; done: boolean } | undefined;

function TestsProof() {
  const reduced = useSyncExternalStore(
    subscribeReduce,
    prefersReduced,
    () => false,
  );
  const [run, setRun] = useState<Run>();
  const total = COPY.tests.scenarios.length;
  useEffect(() => {
    if (!run || run.done) return;
    const timer = window.setTimeout(
      () =>
        setRun((r) =>
          !r
            ? r
            : r.step + 1 >= total
              ? { step: total, done: true }
              : { step: r.step + 1, done: false },
        ),
      reduced ? 0 : 450,
    );
    return () => window.clearTimeout(timer);
  }, [run, reduced, total]);

  const status = (i: number, side: 'before' | 'after') => {
    if (!run) return undefined;
    if (side === 'before') return 'skip';
    if (i >= run.step) return undefined;
    return i === COPY.tests.broken ? 'fail' : 'pass';
  };

  return (
    <>
      <p className={styles.proofSim} data-strong="">
        {COPY.tests.sim}
      </p>
      <p className={styles.proofCaption}>{COPY.tests.change}</p>
      <div className={styles.testsDemo}>
        {(['before', 'after'] as const).map((side) => (
          <div key={side} data-side={side}>
            <p className={styles.focusLabel}>
              {side === 'before' ? COPY.before : COPY.after}
            </p>
            <ul>
              {COPY.tests.scenarios.map((name, i) => {
                const s = status(i, side);
                return (
                  <li key={name} data-status={s}>
                    <span>{name}</span>
                    <span className={styles.testMark}>
                      {s ? COPY.tests[s] : '·'}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p
              className={styles.testOutcome}
              role={side === 'after' ? 'status' : undefined}
            >
              {run?.done || (run && side === 'before')
                ? side === 'before'
                  ? COPY.tests.none
                  : COPY.tests.caught
                : ''}
            </p>
          </div>
        ))}
      </div>
      <div className={styles.proofActions}>
        <button
          type="button"
          className={styles.tool}
          disabled={!!run && !run.done}
          onClick={() => setRun({ step: 0, done: false })}
        >
          {run?.done ? COPY.tests.again : COPY.tests.run}
        </button>
      </div>
    </>
  );
}
