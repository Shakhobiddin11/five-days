import { scanMarkdown } from './extract';

/** A numbered `## N. Title` section of AI_WORKLOG.md, reduced to readable text. */
export interface NarrativeBlock {
  number: number;
  title: string;
  /** Prose paragraphs (inline Markdown kept as written: links, `code`, **bold**). */
  paragraphs: string[];
  /** Bullet items (`- ` / `* `), inline Markdown kept as written. */
  items: string[];
  /** Pipe-table rows without the header separator; the first row is the header. */
  table: string[][];
}

const splitRow = (line: string) =>
  line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());

/**
 * Narrative sections for the AI Workflow screen. Only plain-text lines are
 * used: fenced blocks (session logs) and HTML comments (owner notes) are left
 * out, so nothing hidden in the source is shown to visitors.
 */
export function extractNarrative(markdown: string): NarrativeBlock[] {
  const { lines, roles } = scanMarkdown(markdown);
  const blocks: NarrativeBlock[] = [];
  let current: NarrativeBlock | null = null;
  let paragraph: string[] = [];

  const flush = () => {
    if (current && paragraph.length)
      current.paragraphs.push(paragraph.join(' '));
    paragraph = [];
  };

  lines.forEach((line, index) => {
    if (roles[index] !== 'text') {
      flush();
      return;
    }
    const heading = /^## (\d+)\.\s*(.*)$/.exec(line);
    if (heading) {
      flush();
      current = {
        number: Number(heading[1]),
        title: heading[2]!.trim(),
        paragraphs: [],
        items: [],
        table: [],
      };
      blocks.push(current);
      return;
    }
    if (/^#{1,2} /.test(line)) {
      flush();
      current = null;
      return;
    }
    if (!current) return;
    const trimmed = line.trim();
    if (trimmed === '') return flush();
    if (/^>/.test(trimmed)) return flush();
    if (trimmed.startsWith('|')) {
      flush();
      if (!/^\|?\s*:?-{3,}/.test(trimmed))
        current.table.push(splitRow(trimmed));
      return;
    }
    const item = /^[-*] (.*)$/.exec(trimmed);
    if (item) {
      flush();
      current.items.push(item[1]!.trim());
      return;
    }
    paragraph.push(trimmed);
  });
  flush();
  return blocks;
}
