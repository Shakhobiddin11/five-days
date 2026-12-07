import { useLayoutEffect, useRef, type RefObject } from 'react';
import { buildHash } from '../app/router';
import { COPY } from '../content/copy.ru';
import { LINKS, type Links } from '../content/links';
import styles from './Shell.module.css';

type Props = {
  onClose: () => void;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
  journeyHash: string;
  query: string;
  links?: Links;
};

export function Menu({
  onClose,
  returnFocusRef,
  journeyHash,
  query,
  links = LINKS,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const element = dialog.current;
    const trigger = returnFocusRef.current;
    const openedAt = window.location.hash;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    element?.showModal();
    element?.querySelector<HTMLButtonElement>('button')?.focus();
    return () => {
      element?.close();
      document.body.style.overflow = previousOverflow;
      if (window.location.hash === openedAt) trigger?.focus();
    };
  }, [returnFocusRef]);

  return (
    <dialog
      id="site-menu"
      ref={dialog}
      className={styles.menu}
      aria-labelledby="menu-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          onClose();
        }
        if (event.key === 'Tab') {
          const controls = Array.from(
            event.currentTarget.querySelectorAll<HTMLElement>(
              'button, a[href]',
            ),
          );
          const first = controls[0];
          const last = controls[controls.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last?.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
          }
        }
      }}
    >
      <div className={styles.menuHeader}>
        <h2 id="menu-title" className={styles.menuTitle}>
          {COPY.menu}
        </h2>
        <button
          className={styles.closeButton}
          onClick={onClose}
          aria-label={COPY.closeMenu}
        >
          ×
        </button>
      </div>
      <nav aria-label={COPY.menu} className={styles.menuLinks}>
        <a href={journeyHash} onClick={onClose}>
          {COPY.journey}
        </a>
        <a href={buildHash('workflow', {}, query)} onClick={onClose}>
          {COPY.workflow}
        </a>
        <a href={buildHash('stack', {}, query)} onClick={onClose}>
          {COPY.stack}
        </a>
        {links.github !== null && (
          <a href={links.github} rel="noopener noreferrer" onClick={onClose}>
            {COPY.github}
          </a>
        )}
        {links.worklog !== null && (
          <a href={links.worklog} rel="noopener noreferrer" onClick={onClose}>
            {COPY.worklog}
          </a>
        )}
      </nav>
    </dialog>
  );
}
