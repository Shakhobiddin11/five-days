import { useCallback, useState } from 'react';

const read = (key: string) => {
  try {
    return localStorage.getItem(`five-days:seen:${key}`) === '1';
  } catch {
    return false;
  }
};

/** Introductions play once; a returning visitor goes straight in. */
export function useSeen(key: string): [boolean, () => void] {
  const [seen, setSeen] = useState(() => read(key));
  const mark = useCallback(() => {
    try {
      localStorage.setItem(`five-days:seen:${key}`, '1');
    } catch {
      /* private mode: the introduction simply shows again */
    }
    setSeen(true);
  }, [key]);
  return [seen, mark];
}
