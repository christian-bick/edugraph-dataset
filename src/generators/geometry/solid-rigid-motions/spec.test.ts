import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {SolidRigidMotionsGenerator} from './generator.ts';

it.each([[Area.Rotation, 'rotation'], [Area.Reflection, 'reflection'], [Area.Translation, 'translation']] as const)(
    'selects the exact %s generation profile', (area, motion) => {
        const result = generateWithLabels(new SolidRigidMotionsGenerator(), [Scope.ThreeDimensional, area]);
        expect(result?.data.motion.kind).toEqual(motion);
        expect(result?.labels).toEqual([area]);
    });
