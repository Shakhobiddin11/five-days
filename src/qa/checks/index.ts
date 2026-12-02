import type { DomCheck, DomCheckId } from './types';
import { checkOverflow } from './overflow';
import { checkContrast } from './contrast';
import { checkTapTarget } from './tapTarget';
import { checkAltText } from './altText';
import { checkAccessibleName } from './accessibleName';

export type { DomCheck, DomCheckId, DomViolation } from './types';

/**
 * The five DOM-measured checks of SPEC §6.4.
 * `overflow` and `tapTarget` are meant for the phone measurement instance;
 * the others apply to both instances. Choosing instances, grouping by
 * source and reconciling with predicted findings belong to runPreflight (P4).
 */
export const DOM_CHECKS: Readonly<Record<DomCheckId, DomCheck>> = {
  overflow: checkOverflow,
  contrast: checkContrast,
  tapTarget: checkTapTarget,
  altText: checkAltText,
  accessibleName: checkAccessibleName,
};

export {
  checkOverflow,
  checkContrast,
  checkTapTarget,
  checkAltText,
  checkAccessibleName,
};
