import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {PyramidVolumeProblem} from '../../../types/problems.ts';
import {PyramidVolumeRelationsGeneratorSchema, type PyramidVolumeRelationsGeneratorConfig} from './spec.ts';

const integer = (low: number, high: number): number => low + Math.floor(random() * (high - low + 1));
const two = <T>(first: T, second: T): T => random() < 0.5 ? first : second;

export class PyramidVolumeRelationsGenerator
implements ProblemGenerator<PyramidVolumeProblem, PyramidVolumeRelationsGeneratorConfig> {
    type = 'shape' as const;
    schema = PyramidVolumeRelationsGeneratorSchema;

    generate() {
        const base = two('rectangle', 'right-triangle');
        const width = 2 * integer(2, 6), depth = integer(3, 10), height = 3 * integer(1, 5);
        const baseArea = width * depth / (base === 'right-triangle' ? 2 : 1);
        const data: PyramidVolumeProblem = {
            kind: 'pyramid-volume-relations', base, width, depth, baseArea, height,
            volume: baseArea * height / 3, unit: two('m', 'ft'), inverseUnknown: two('height', 'base-area')
        };
        return {data};
    }
}

export default new PyramidVolumeRelationsGenerator();
