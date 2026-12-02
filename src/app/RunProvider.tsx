import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react';
import type { Action } from '../engine/actions';
import { reducer } from '../engine/reducer';
import type { RunState, StepId } from '../engine/types';
import { decodeRunQuery, withRunQuery, type DecodedRun } from './runUrl';

type Snapshot = DecodedRun & { edited: boolean };
type Update =
  { kind: 'restore'; run: DecodedRun } | { kind: 'edit'; action: Action };

function updateRun(current: Snapshot, update: Update): Snapshot {
  if (update.kind === 'restore') return { ...update.run, edited: false };
  const state = reducer(current.state, update.action);
  if (state === current.state) return current;
  return { state, invalid: false, edited: true };
}

const hashQuery = () => {
  const hash = window.location.hash;
  const separator = hash.indexOf('?');
  return separator === -1 ? '' : hash.slice(separator + 1);
};

const context = createContext<{
  state: RunState;
  invalid: boolean;
  dispatch: Dispatch<Action>;
} | null>(null);

export function RunProvider({
  children,
  hashForStep,
}: {
  children: ReactNode;
  hashForStep: (step: StepId) => string;
}) {
  const [snapshot, update] = useReducer(updateRun, undefined, (): Snapshot => ({
    ...decodeRunQuery(hashQuery()),
    edited: false,
  }));
  const dispatch = useCallback<Dispatch<Action>>(
    (action) => update({ kind: 'edit', action }),
    [],
  );

  useEffect(() => {
    const restore = () =>
      update({ kind: 'restore', run: decodeRunQuery(hashQuery()) });
    window.addEventListener('popstate', restore);
    window.addEventListener('hashchange', restore);
    return () => {
      window.removeEventListener('popstate', restore);
      window.removeEventListener('hashchange', restore);
    };
  }, []);

  useEffect(() => {
    if (!snapshot.edited) return;
    const query = hashQuery();
    const hash = `${hashForStep(snapshot.state.step)}?${withRunQuery(query, snapshot.state)}`;
    if (hash === window.location.hash) return;
    const current = decodeRunQuery(query);
    if (current.state.step !== snapshot.state.step)
      window.history.pushState(null, '', hash);
    else window.history.replaceState(window.history.state, '', hash);
  }, [hashForStep, snapshot]);

  return (
    <context.Provider
      value={{ state: snapshot.state, invalid: snapshot.invalid, dispatch }}
    >
      {children}
    </context.Provider>
  );
}

export function useRun() {
  const run = useContext(context);
  if (!run) throw new Error('useRun requires RunProvider');
  return run;
}
