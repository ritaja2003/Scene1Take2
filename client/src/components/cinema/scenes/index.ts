import { eventHorizon } from './eventHorizon';
import { dustHorizon } from './dustHorizon';
import { tidalWorld } from './tidalWorld';
import { nebulaDrift } from './nebulaDrift';
import { projectorBeam } from './projectorBeam';

export type { Scene } from './utils';

/** Scene factories, in playback order. Each is an original procedural composition. */
export const SCENES = [eventHorizon, dustHorizon, projectorBeam, tidalWorld, nebulaDrift];
