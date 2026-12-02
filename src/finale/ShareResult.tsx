import { useEffect, useRef, useState } from 'react';
import { buildHash } from '../app/router';
import { withRunQuery } from '../app/runUrl';
import type { RunState } from '../engine/types';
import { finaleCopy as copy } from './finaleCopy.ru';
import styles from './Finale.module.css';

export function ShareResult({ state }: { state: RunState }) {
  const personal = state.mode === 'play';
  const [notice, setNotice] = useState<{
    kind: 'copied' | 'fallback';
    url: string;
  }>();
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (notice?.kind === 'fallback') {
      field.current?.focus();
      field.current?.select();
    }
  }, [notice]);

  async function share() {
    const url = new URL(window.location.pathname, window.location.origin);
    url.hash = buildHash('finale', {}, personal ? withRunQuery('', state) : '');
    try {
      await navigator.clipboard.writeText(url.href);
      setNotice({ kind: 'copied', url: url.href });
    } catch {
      setNotice({ kind: 'fallback', url: url.href });
    }
  }

  return (
    <div className={styles.share}>
      <button type="button" className="button" onClick={() => void share()}>
        {personal ? copy.shareRun : copy.shareProject}
      </button>
      <p role="status">
        {notice?.kind === 'copied' && copy.copied}
        {notice?.kind === 'fallback' && copy.shareFallback}
      </p>
      {notice?.kind === 'fallback' && (
        <label className={styles.shareField}>
          {personal ? copy.shareRunField : copy.shareProjectField}
          <input
            ref={field}
            type="url"
            readOnly
            value={notice.url}
            onFocus={(event) => event.currentTarget.select()}
          />
        </label>
      )}
    </div>
  );
}
