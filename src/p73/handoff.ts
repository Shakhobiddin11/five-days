import { buildHash } from '../app/router';
import { withRunQuery } from '../app/runUrl';
import { FEATURES } from '../content/scenario.ru';
import { createRun } from '../engine/presets';
import type { FeatureId } from '../engine/types';

const ORDER = FEATURES.map((f) => f.id);

/** Hand the plan to the current journey: Chapter 2 is the existing Day 2. */
export function dayTwoHref(plan: readonly FeatureId[]): string {
  const run = {
    ...createRun(),
    kept: ORDER.filter((id) => plan.includes(id)),
    step: 'day2' as const,
    furthest: 'day2' as const,
  };
  return buildHash('day', { day: 2 }, withRunQuery('', run));
}
