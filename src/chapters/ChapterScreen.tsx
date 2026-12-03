import { useState, type ComponentType } from 'react';
import { ChapterTitle } from './kit';
import { LegacyChapter } from './LegacyChapter';
import { ChapterOne } from './one/ChapterOne';
import { ChapterTwo } from './two/ChapterTwo';
import { ChapterFour } from './four/ChapterFour';
import { CHAPTER_TITLES, type ChapterNumber } from './story/chapters.ru';
import type { ChapterProps } from './types';

// Codex replaces 3 and 5 with src/chapters/{three,five} (CREATIVE-SPEC §7).
const BODIES: Record<ChapterNumber, ComponentType<ChapterProps>> = {
  1: ChapterOne,
  2: ChapterTwo,
  3: (props) => <LegacyChapter day={3} {...props} />,
  4: ChapterFour,
  5: (props) => <LegacyChapter day={5} {...props} />,
};

/**
 * Drop-in for <Day>. The title card opens only when the visitor entered the
 * chapter by a decision in this visit (`entered`, from RunProvider's
 * `edited`). A restored or shared run lands on the chapter's action. Mount
 * it with `key={day}` so each chapter starts fresh.
 */
export function ChapterScreen({
  day,
  entered = false,
  ...props
}: ChapterProps & { day: number; entered?: boolean }) {
  const n = (day >= 1 && day <= 5 ? day : 1) as ChapterNumber;
  const [open, setOpen] = useState(!entered);
  const t = CHAPTER_TITLES[n];
  if (!open)
    return (
      <ChapterTitle
        n={n}
        title={t.title}
        lines={t.lines}
        cta={t.cta}
        onOpen={() => setOpen(true)}
      />
    );
  const Body = BODIES[n];
  return <Body {...props} />;
}
