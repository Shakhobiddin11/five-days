import type { ComponentType } from 'react';
import { ChapterTitle, useSeen } from './kit';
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

/** Drop-in for <Day>: a once-only title card, then the chapter body. */
export function ChapterScreen({
  day,
  ...props
}: ChapterProps & { day: number }) {
  const n = (day >= 1 && day <= 5 ? day : 1) as ChapterNumber;
  const [seen, markSeen] = useSeen(`chapter-${n}`);
  const t = CHAPTER_TITLES[n];
  if (!seen)
    return (
      <ChapterTitle
        n={n}
        title={t.title}
        lines={t.lines}
        cta={t.cta}
        onOpen={markSeen}
      />
    );
  const Body = BODIES[n];
  return <Body {...props} />;
}
