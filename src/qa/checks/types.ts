/**
 * DOM-measured pre-flight checks (SPEC §6.4).
 *
 * `DomCheckId` mirrors the DOM-measured members of `CheckId` in SPEC §5.1.
 * When `src/engine/types.ts` lands on main, this can become
 * `Extract<CheckId, 'overflow' | 'contrast' | 'tapTarget' | 'altText' | 'accessibleName'>`.
 */
export type DomCheckId =
  'overflow' | 'contrast' | 'tapTarget' | 'altText' | 'accessibleName';

export interface DomViolation {
  check: DomCheckId;
  /** The offending element (a reference into the measured DOM). */
  element: Element;
  /**
   * Value of the closest `data-source` attribute at or above the element,
   * e.g. `defect:core` or `layer:mobile`. Grouping and reconciliation against
   * predicted findings happen elsewhere (runPreflight, P4).
   */
  source: string | null;
  /** Developer-facing diagnostic. Not UI copy. */
  detail: string;
}

/** A check is a pure function of the rendered DOM under `root`. */
export type DomCheck = (root: Element) => DomViolation[];
