import type { ReactNode } from 'react';
import { LINKS } from '../content/links';
import styles from './Workflow.module.css';

const TOKEN = /\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`|\*\*([^*]+)\*\*/g;
const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

/**
 * Repository-relative paths become GitHub links; only https links are kept
 * as links at all, so nothing in the log can inject another URL scheme.
 */
export function resolveHref(href: string): string | null {
  if (/^https:\/\//.test(href)) return href;
  if (/^[a-z]+:/i.test(href) || href.startsWith('//')) return null;
  const path = href.replace(/^\.?\//, '');
  if (path.split('/').includes('..')) return null;
  return `${LINKS.github}/blob/main/${path}`;
}

/**
 * The inline Markdown subset the worklog uses: `code`, **bold** and links.
 * Link labels stay in the sentence as text; the links themselves are listed
 * by `Sources` as full-size touch targets (44 px, as on every screen).
 */
export function Inline({ text }: { text: string }) {
  const nodes: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(TOKEN)) {
    const index = match.index;
    if (index > last) nodes.push(text.slice(last, index));
    const [whole, label, , code, bold] = match;
    const key = `${index}`;
    if (label !== undefined)
      nodes.push(
        <span key={key} className={styles.linkLabel}>
          {label}
        </span>,
      );
    else if (code !== undefined) nodes.push(<code key={key}>{code}</code>);
    else if (bold !== undefined) nodes.push(<strong key={key}>{bold}</strong>);
    else nodes.push(whole);
    last = index + whole.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return <>{nodes}</>;
}

export function linksIn(text: string) {
  return Array.from(text.matchAll(LINK)).flatMap(([, label, href]) => {
    const url = resolveHref(href!);
    return url ? [{ label: label!, url }] : [];
  });
}

export function Sources({ text }: { text: string }) {
  const links = linksIn(text);
  if (!links.length) return null;
  return (
    <span className={styles.sources}>
      {links.map(({ label, url }, i) => (
        <a key={i} href={url} target="_blank" rel="noreferrer">
          {label}
          <span aria-hidden="true"> ↗</span>
        </a>
      ))}
    </span>
  );
}

/** Inline text followed by its source links. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      <Inline text={text} />
      <Sources text={text} />
    </>
  );
}
