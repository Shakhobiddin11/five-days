import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useRef,
  type Dispatch,
  type ReactNode,
} from 'react';
import type { Action } from '../engine/actions';
import { reducer } from '../engine/reducer';
import type { RunState, StepId } from '../engine/types';
import { parseHash, runHashChange } from './router';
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

const defaultRestore = (hash: string) => decodeRunQuery(parseHash(hash).query);

const context = createContext<{
  state: RunState;
  invalid: boolean;
  dispatch: Dispatch<Action>;
} | null>(null);

export function RunProvider({
  children,
  hashForStep,
  restoreRun = defaultRestore,
}: {
  children: ReactNode;
  hashForStep: (step: StepId) => string;
  restoreRun?: (hash: string) => DecodedRun;
}) {
  const savedHash = useRef(window.location.hash);
  const [snapshot, update] = useReducer(updateRun, undefined, (): Snapshot => ({
    ...restoreRun(window.location.hash),
    edited: false,
  }));
  const dispatch = useCallback<Dispatch<Action>>(
    (action) => update({ kind: 'edit', action }),
    [],
  );

  useEffect(() => {
    const restore = () => {
      const hash = window.location.hash;
      if (hash === savedHash.current) return;
      savedHash.current = hash;
      update({ kind: 'restore', run: restoreRun(hash) });
    };
    window.addEventListener('popstate', restore);
    window.addEventListener('hashchange', restore);
    return () => {
      window.removeEventListener('popstate', restore);
      window.removeEventListener('hashchange', restore);
    };
  }, [restoreRun]);

  useEffect(() => {
    if (!snapshot.edited) return;
    const previousHash = window.location.hash;
    if (previousHash !== savedHash.current) return;
    const query = parseHash(previousHash).query;
    const path = hashForStep(snapshot.state.step);
    const hash = `${path}?${withRunQuery(query, snapshot.state)}`;
    if (hash === previousHash) return;
    const current = restoreRun(previousHash);
    if (
      current.state.step !== snapshot.state.step ||
      previousHash.split('?', 1)[0] !== path
    )
      window.history.pushState(null, '', hash);
    else window.history.replaceState(window.history.state, '', hash);
    savedHash.current = hash;
    window.dispatchEvent(new Event(runHashChange));
  }, [hashForStep, restoreRun, snapshot]);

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
