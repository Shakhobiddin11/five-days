import { FEATURE_BY_ID } from '../../content/scenario.ru';
import {
  PREVIEW_BLOCK_IDS,
  type FeatureId,
  type LayerId,
  type PreviewBlockId,
  type PreviewState,
} from '../../engine/types';

export function blocksFor(features: readonly FeatureId[]): PreviewBlockId[] {
  const set = new Set(features.map((id) => FEATURE_BY_ID[id].previewBlock));
  if (features.includes('core')) {
    set.add('header');
    set.add('hero');
    set.add('footer');
  }
  return PREVIEW_BLOCK_IDS.filter((b) => set.has(b));
}

/** A preview of exactly these features, for chapters that stage their own. */
export function stagePreview(
  features: readonly FeatureId[],
  device: PreviewState['device'],
  options: {
    stage?: PreviewState['stage'];
    layers?: readonly LayerId[];
  } = {},
): PreviewState {
  const blocks = blocksFor(features);
  return {
    stage: blocks.length ? (options.stage ?? 'content') : 'empty',
    blocks,
    layers: [...(options.layers ?? [])],
    defects: [],
    device,
  };
}

export const blockOf = (id: FeatureId) => FEATURE_BY_ID[id].previewBlock;
