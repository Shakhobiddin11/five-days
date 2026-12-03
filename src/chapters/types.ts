import type { Dispatch } from 'react';
import type { Action } from '../engine/actions';
import type { RunState } from '../engine/types';
import type { PreflightFinding } from '../qa/runPreflight';

/** Every chapter body receives the run and owns its whole flow. */
export interface ChapterProps {
  state: RunState;
  dispatch: Dispatch<Action>;
  restored?: boolean;
  onRelease?: (findings?: readonly PreflightFinding[]) => void;
}
