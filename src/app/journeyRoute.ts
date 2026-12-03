import { MY_WEEK } from '../engine/presets';
import { reducer } from '../engine/reducer';
import { STEP_IDS, type StepId } from '../engine/types';
import { buildHash, parseHash, type HashRoute } from './router';
import { decodeRunQuery, hasRunQuery, type DecodedRun } from './runUrl';

export function routeForStep(step: StepId): Omit<HashRoute, 'query'> {
  if (step === 'intro' || step === 'finale') return { route: step, params: {} };
  return { route: 'day', params: { day: STEP_IDS.indexOf(step) } };
}

export function hashForJourneyStep(step: StepId): string {
  const { route, params } = routeForStep(step);
  return buildHash(route, params);
}

export function resolveJourney(hash: string): {
  location: HashRoute;
  run: DecodedRun;
  redirect: Omit<HashRoute, 'query'> | null;
} {
  const location = parseHash(hash);
  const { route, params, query } = location;
  const run = decodeRunQuery(query);
  if (route !== 'day' && route !== 'release' && route !== 'finale')
    return { location, run, redirect: null };

  if (route === 'finale' && !hasRunQuery(query))
    return {
      location,
      run: { state: MY_WEEK, invalid: false },
      redirect: null,
    };

  const requested = route === 'day' ? STEP_IDS[params.day!]! : 'finale';
  const available = run.state.furthest;
  const blocked = STEP_IDS.indexOf(requested) > STEP_IDS.indexOf(available);
  if (blocked) {
    const redirect = routeForStep(available);
    const state = reducer(run.state, { type: 'GO_TO_STEP', step: available });
    return {
      location: { ...redirect, query },
      run: { ...run, state },
      redirect,
    };
  }

  const state = reducer(run.state, { type: 'GO_TO_STEP', step: requested });
  if (route === 'release') {
    const redirect = routeForStep('finale');
    return {
      location: { ...redirect, query },
      run: { ...run, state },
      redirect,
    };
  }
  return { location, run: { ...run, state }, redirect: null };
}

export const restoreJourneyRun = (hash: string): DecodedRun =>
  resolveJourney(hash).run;
