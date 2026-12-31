import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {PlaneGridMotionsGenerator} from './generator.ts';

const generator = new PlaneGridMotionsGenerator();
it.each([[Area.Reflection, 'reflection'], [Area.Rotation, 'rotation'], [Area.Translation, 'translation']] as const)(
    'selects exactly the %s profile without changing the model family', (area, motion) => {
        const sample = generateWithLabels(generator, [area, Scope.TwoDimensional]);
        expect(sample?.data.motion).toBe(motion);
        expect(sample?.labels).toEqual([area]);
        expect(sample?.data.images.reflection).toHaveLength(6);
    });
