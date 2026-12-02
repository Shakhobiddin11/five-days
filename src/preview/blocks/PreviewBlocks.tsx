import type { ReactNode } from 'react';
import { COPY } from '../../content/copy.ru';
import type {
  DefectId,
  PreviewBlockId,
  PreviewState,
} from '../../engine/types';
import { BLOCK_LABELS, PREVIEW_COPY } from '../previewCopy.ru';
import stackMark from './stack-mark.png';

type Active = (defect: DefectId) => boolean;
type PanelId = Exclude<
  PreviewBlockId,
  'header' | 'hero' | 'footer' | 'themeToggle' | 'langToggle' | 'soundToggle'
>;
type ToggleId = 'themeToggle' | 'langToggle' | 'soundToggle';

export const HEADER_TOGGLES: readonly ToggleId[] = [
  'themeToggle',
  'langToggle',
  'soundToggle',
];

function Toggle({ id, active }: { id: ToggleId; active: Active }) {
  switch (id) {
    case 'themeToggle':
      return (
        <button
          type="button"
          className="preview-theme-control"
          data-preview-block={id}
          data-source={
            active('darkThemeDefect') ? 'defect:darkTheme' : 'feature:darkTheme'
          }
        >
          {PREVIEW_COPY.theme}
        </button>
      );
    case 'langToggle':
      return (
        <button
          type="button"
          data-preview-block={id}
          data-source={
            active('englishDefect') ? 'defect:english' : 'feature:english'
          }
          data-simulated-mixed-language={active('englishDefect') || undefined}
        >
          {active('englishDefect')
            ? PREVIEW_COPY.languageMixed
            : PREVIEW_COPY.language}
        </button>
      );
    case 'soundToggle':
      return (
        <button
          type="button"
          data-preview-block={id}
          data-source={active('soundDefect') ? 'defect:sound' : 'feature:sound'}
          data-simulated-autoplay={active('soundDefect') || undefined}
        >
          {active('soundDefect') ? PREVIEW_COPY.soundAuto : PREVIEW_COPY.sound}
        </button>
      );
  }
}

export function Header({
  toggles,
  active,
}: {
  toggles: readonly ToggleId[];
  active: Active;
}) {
  return (
    <header
      className="preview-masthead"
      data-preview-block="header"
      data-source="feature:core"
    >
      <div
        className="preview-core-strip"
        data-source={active('coreDefect') ? 'defect:core' : undefined}
      >
        <strong className="preview-brand">{COPY.wordmark}</strong>
        <span className="preview-model-label">{PREVIEW_COPY.model}</span>
      </div>
      {toggles.length > 0 && (
        <div className="preview-header-toggles">
          {toggles.map((id) => (
            <Toggle key={id} id={id} active={active} />
          ))}
        </div>
      )}
    </header>
  );
}

export function Hero({ weakContrast }: { weakContrast: boolean }) {
  return (
    <section
      className="preview-hero"
      data-preview-block="hero"
      data-source="feature:core"
    >
      <p className="preview-kicker">{PREVIEW_COPY.tagline}</p>
      <h2>{COPY.headline}</h2>
      <p className="preview-hero-lead">{PREVIEW_COPY.intro}</p>
      <p
        className="preview-secondary"
        data-source={weakContrast ? 'layer:a11y' : undefined}
      >
        {PREVIEW_COPY.secondary}
      </p>
    </section>
  );
}

export function Footer({ tests }: { tests: boolean }) {
  return (
    <footer
      className="preview-footer"
      data-preview-block="footer"
      data-source="feature:core"
    >
      <span>{COPY.wordmark}</span>
      {tests && (
        <span className="preview-test-status" data-source="layer:tests">
          {PREVIEW_COPY.tests}
        </span>
      )}
    </footer>
  );
}

function Journey({ defect }: { defect: boolean }) {
  return (
    <div className="preview-days" aria-label={PREVIEW_COPY.days}>
      {[1, 2, 3, 4, 5].map((day) => (
        <button
          key={day}
          type="button"
          aria-label={PREVIEW_COPY.day(day)}
          data-source={defect && day === 1 ? 'defect:journey' : undefined}
        >
          {day}
        </button>
      ))}
    </div>
  );
}

function Workflow({ defect }: { defect: boolean }) {
  return (
    <p
      className="preview-workflow-note"
      data-source={defect ? 'defect:workflow' : undefined}
    >
      {PREVIEW_COPY.workflow}
    </p>
  );
}

function Stack({ defect }: { defect: boolean }) {
  return (
    <div className="preview-stack-row">
      {/* eslint-disable-next-line jsx-a11y/alt-text -- Missing alt is an intentional defect inside the inert simulation. */}
      <img
        src={stackMark}
        width={32}
        height={32}
        alt={defect ? undefined : PREVIEW_COPY.stackLogo}
        data-source={defect ? 'defect:stack' : undefined}
      />
      <span>{PREVIEW_COPY.stack}</span>
    </div>
  );
}

function Comparison({ defect }: { defect: boolean }) {
  return (
    <div className="preview-comparison-row">
      <p>{PREVIEW_COPY.comparison}</p>
      <button
        type="button"
        aria-label={defect ? undefined : PREVIEW_COPY.comparisonOpen}
        data-source={defect ? 'defect:comparison' : undefined}
      >
        <span className="preview-icon-arrow" aria-hidden="true" />
      </button>
    </div>
  );
}

function Share({ defect }: { defect: boolean }) {
  return (
    <button
      type="button"
      data-source={defect ? 'defect:share' : undefined}
      data-simulated-state-loss={defect || undefined}
    >
      {defect ? PREVIEW_COPY.shareLost : PREVIEW_COPY.share}
    </button>
  );
}

function Chat({ defect }: { defect: boolean }) {
  return (
    <p
      data-source={defect ? 'defect:chat' : undefined}
      data-simulated-client-key={defect || undefined}
    >
      {defect ? PREVIEW_COPY.chatRisk : PREVIEW_COPY.chat}
    </p>
  );
}

function Scene({ defect }: { defect: boolean }) {
  return (
    <div
      data-source={defect ? 'defect:scene3d' : undefined}
      data-simulated-heavy-scene={defect || undefined}
    >
      <div className="preview-scene" aria-hidden="true">
        <span />
        <span />
      </div>
      <p>{defect ? PREVIEW_COPY.sceneHeavy : PREVIEW_COPY.scene}</p>
    </div>
  );
}

function Onboarding({ defect }: { defect: boolean }) {
  return (
    <div
      data-source={defect ? 'defect:onboarding' : undefined}
      data-simulated-no-skip={defect || undefined}
    >
      <p>{PREVIEW_COPY.onboarding}</p>
      <div className="preview-onboarding-actions">
        <button type="button">{PREVIEW_COPY.onboardingNext}</button>
        {!defect && (
          <button type="button">{PREVIEW_COPY.onboardingSkip}</button>
        )}
      </div>
    </div>
  );
}

const PANELS: Record<
  PanelId,
  { source: string; render: (active: Active) => ReactNode }
> = {
  journey: {
    source: 'journey',
    render: (active) => <Journey defect={active('journeyDefect')} />,
  },
  workflow: {
    source: 'workflow',
    render: (active) => <Workflow defect={active('workflowDefect')} />,
  },
  stack: {
    source: 'stack',
    render: (active) => <Stack defect={active('stackDefect')} />,
  },
  comparison: {
    source: 'comparison',
    render: (active) => <Comparison defect={active('comparisonDefect')} />,
  },
  share: {
    source: 'share',
    render: (active) => <Share defect={active('shareDefect')} />,
  },
  chat: {
    source: 'chat',
    render: (active) => <Chat defect={active('chatDefect')} />,
  },
  scene3d: {
    source: 'scene3d',
    render: (active) => <Scene defect={active('scene3dDefect')} />,
  },
  onboarding: {
    source: 'onboarding',
    render: (active) => <Onboarding defect={active('onboardingDefect')} />,
  },
};

export function isPanel(id: PreviewBlockId): id is PanelId {
  return Object.prototype.hasOwnProperty.call(PANELS, id);
}

export function Panel({
  id,
  active,
  exiting = false,
}: {
  id: PanelId;
  active: Active;
  exiting?: boolean;
}) {
  const { source, render } = PANELS[id];
  return (
    <section
      className="preview-panel"
      data-preview-block={exiting ? undefined : id}
      data-preview-exiting={exiting || undefined}
      data-source={`feature:${source}`}
    >
      <h3>{BLOCK_LABELS[id]}</h3>
      {render(active)}
    </section>
  );
}

export function Wireframe({ blocks }: { blocks: PreviewState['blocks'] }) {
  return (
    <div className="preview-wireframe">
      {blocks.map((id) => (
        <div key={id} data-preview-block={id} data-source={`block:${id}`}>
          {BLOCK_LABELS[id]}
        </div>
      ))}
    </div>
  );
}
