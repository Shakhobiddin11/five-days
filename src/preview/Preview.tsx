import { useEffect, useState } from 'react';
import {
  FEATURE_IDS,
  LAYER_IDS,
  PREVIEW_BLOCK_IDS,
  type PreviewState,
} from '../engine/types';
import {
  Footer,
  HEADER_TOGGLES,
  Header,
  Hero,
  Panel,
  Wireframe,
  isPanel,
} from './blocks/PreviewBlocks';
import { PREVIEW_COPY } from './previewCopy.ru';
import './layers/base.css';
import './layers/design.css';
import './layers/mobile.css';
import './layers/a11y.css';
import './layers/motion.css';
import './layers/tests.css';
import './defects.css';

type PanelId = Parameters<typeof Panel>[0]['id'];
const EXIT_TIMEOUT_MS = 240;

function Panels({
  ids,
  active,
  animate,
  mobileOverflow,
}: {
  ids: PanelId[];
  active: Parameters<typeof Panel>[0]['active'];
  animate: boolean;
  mobileOverflow: boolean;
}) {
  const key = ids.join(',');
  const [present, setPresent] = useState({
    key,
    ids,
    leaving: [] as PanelId[],
  });
  if (present.key !== key || (!animate && present.leaving.length > 0)) {
    setPresent({
      key,
      ids,
      leaving: animate ? present.ids.filter((id) => !ids.includes(id)) : [],
    });
  }

  const leaving = animate ? present.leaving : [];
  useEffect(() => {
    if (!animate || present.leaving.length === 0) return;
    const timer = window.setTimeout(
      () => setPresent((current) => ({ ...current, leaving: [] })),
      EXIT_TIMEOUT_MS,
    );
    return () => window.clearTimeout(timer);
  }, [animate, present.leaving]);

  return (
    <div
      className="preview-panels"
      data-source={mobileOverflow ? 'layer:mobile' : undefined}
    >
      {PREVIEW_BLOCK_IDS.filter(isPanel)
        .filter((id) => ids.includes(id) || leaving.includes(id))
        .map((id) => (
          <Panel
            key={id}
            id={id}
            active={active}
            exiting={leaving.includes(id)}
          />
        ))}
    </div>
  );
}

type PreviewProps = {
  state: PreviewState;
  /** Hidden preflight measurements can disable effects while keeping layer attributes. */
  animate?: boolean;
  showSummary?: boolean;
};

export function PreviewSummary({
  state,
  debug = false,
}: {
  state: PreviewState;
  debug?: boolean;
}) {
  const summary = debug
    ? PREVIEW_COPY.debugSummary(state)
    : PREVIEW_COPY.summary(state);
  return (
    <p
      className="preview-summary"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <span key={summary}>{summary}</span>
    </p>
  );
}

export function Preview({
  state,
  animate = true,
  showSummary = true,
}: PreviewProps) {
  const { stage, blocks, device } = state;
  const assembled = stage === 'assembled';
  const layerOn = (id: PreviewState['layers'][number]) =>
    assembled && state.layers.includes(id);
  const active = (id: PreviewState['defects'][number]) =>
    assembled && state.defects.includes(id);
  const effects = animate && layerOn('motion');
  const layerAttributes = Object.fromEntries(
    LAYER_IDS.map((id) => [`data-layer-${id}`, layerOn(id) ? 'on' : 'off']),
  );
  const defectAttributes = Object.fromEntries(
    FEATURE_IDS.map((id) => [
      `data-defect-${id.toLowerCase()}`,
      active(`${id}Defect`) ? 'on' : 'off',
    ]),
  );

  return (
    <>
      <div
        data-preview=""
        data-device={device}
        data-stage={stage}
        data-animate={effects ? 'on' : 'off'}
        {...layerAttributes}
        {...defectAttributes}
        aria-hidden="true"
        inert
      >
        {stage === 'empty' ? (
          <div className="preview-empty">
            <span className="preview-cursor" />
          </div>
        ) : stage === 'wireframe' ? (
          <Wireframe blocks={blocks} />
        ) : (
          <div className="preview-document">
            {blocks.includes('header') && (
              <Header
                active={active}
                toggles={HEADER_TOGGLES.filter((id) => blocks.includes(id))}
              />
            )}
            {blocks.includes('hero') && (
              <Hero weakContrast={assembled && !layerOn('a11y')} />
            )}
            <Panels
              ids={blocks.filter(isPanel)}
              active={active}
              animate={effects}
              mobileOverflow={assembled && !layerOn('mobile')}
            />
            {blocks.includes('footer') && <Footer tests={layerOn('tests')} />}
          </div>
        )}
      </div>
      {showSummary && <PreviewSummary state={state} />}
    </>
  );
}
