import {
  useId,
  useRef,
  useState,
  type FocusEvent,
  type ReactNode,
} from 'react';
import styles from './ChapterProduct.module.css';

export function ChapterProduct({
  className,
  children,
  preview,
  afterPreview,
  compactBudget,
}: {
  className?: string;
  children?: ReactNode;
  preview?: ReactNode;
  afterPreview?: ReactNode;
  compactBudget?: string;
}) {
  const [open, setOpen] = useState(true);
  const content = useRef<HTMLDivElement>(null);
  const returnScroll = useRef<number | null>(null);
  const id = useId();
  const hasPreview = preview != null;

  function togglePreview() {
    setOpen(!open);
    if (open) {
      const previous = returnScroll.current;
      const previewBounds = content.current?.getBoundingClientRect();
      returnScroll.current = null;
      if (
        previous != null &&
        previewBounds &&
        previewBounds.bottom > mobileChapterTop() &&
        previewBounds.top < window.innerHeight
      ) {
        requestAnimationFrame(() =>
          window.scrollTo({ top: previous, behavior: 'instant' }),
        );
      }
      return;
    }

    returnScroll.current = window.scrollY;
    requestAnimationFrame(() => {
      content.current?.focus({ preventScroll: true });
      content.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
  }

  return (
    <>
      {hasPreview && (
        <div
          className={styles.bar}
          data-mobile-preview-bar=""
          data-standalone-budget={compactBudget != null || undefined}
        >
          {compactBudget != null && (
            <span
              className={styles.budget}
              data-mobile-budget
              aria-live="polite"
            >
              {compactBudget}
            </span>
          )}
          <button
            type="button"
            className={styles.toggle}
            aria-controls={id}
            aria-expanded={open}
            data-mobile-preview-toggle=""
            onClick={togglePreview}
          >
            {open ? 'Скрыть макет' : 'Показать макет'}
          </button>
        </div>
      )}
      <div className={className} data-chapter-product="">
        {children}
        {hasPreview && (
          <div
            ref={content}
            id={id}
            tabIndex={-1}
            className={styles.preview}
            data-mobile-preview-content=""
            data-open={open}
          >
            {preview}
          </div>
        )}
        {afterPreview}
      </div>
    </>
  );
}

export function mobileChapterTop() {
  const header = document.querySelector('[data-journey-header]');
  const bar = document.querySelector('[data-mobile-preview-bar]');
  const barBottom =
    bar && getComputedStyle(bar).position === 'sticky'
      ? bar.getBoundingClientRect().bottom
      : 0;
  return Math.max(header?.getBoundingClientRect().bottom ?? 0, barBottom);
}

export function showMobileChapterFocus(event: FocusEvent<HTMLDivElement>) {
  const target = event.target;
  if (!target.matches(':focus-visible') || window.innerWidth >= 1024) return;

  requestAnimationFrame(() => {
    if (document.activeElement !== target) return;
    const top = mobileChapterTop();
    const control = target.getBoundingClientRect();
    if (top > 0 && control.top < top && control.bottom > 0) {
      window.scrollBy(0, control.top - top - 8);
    }
  });
}
