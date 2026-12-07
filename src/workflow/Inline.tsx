import type { ReactNode } from 'react';
import { evidenceSourceUrl } from '../content/evidence';
import styles from './Workflow.module.css';

const TOKEN = /\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`|\*\*([^*]+)\*\*/g;
const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

/**
 * Repository-relative paths become GitHub links; only https links are kept
 * as links at all, so nothing in the log can inject another URL scheme.
 */
export function resolveHref(
  href: string,
  sourceRef?: string | null,
): string | null {
  if (/^https:\/\//.test(href)) return href;
  return evidenceSourceUrl(href, sourceRef);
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

/**
 * A link to the whole worklog, from inside the worklog, points back to the
 * page the reader is on: it is shown as text, not as a source. The page
 * header links to AI_WORKLOG.md once.
 */
const SELF = /^(?:\.\/)?AI_WORKLOG\.md$/;

export function linksIn(text: string) {
  return Array.from(text.matchAll(LINK)).flatMap(([, label, href]) => {
    if (SELF.test(href!)) return [];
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

/**
 * Inline text followed by its source links. When the text is nothing but
 * links, each link already carries its label: it is shown once, as a link.
 */
export function Rich({ text }: { text: string }) {
  const onlyLinks =
    linksIn(text).length > 0 &&
    !/[\p{L}\p{N}]/u.test(
      text.replace(LINK, (whole, _label, href: string) =>
        SELF.test(href) ? whole : '',
      ),
    );
  if (onlyLinks) return <Sources text={text} />;
  return (
    <>
      <Inline text={text} />
      <Sources text={text} />
    </>
  );
}
