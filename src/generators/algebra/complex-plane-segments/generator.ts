import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {ComplexPlaneSegmentProblem} from '../../../types/problems.ts';
import {complexPlaneSegment} from '../../../types/complex-plane-problems.ts';
import {pick} from '../../ratio/helpers.ts';
import {ComplexPlaneSegmentsGeneratorSchema, type ComplexPlaneSegmentsGeneratorConfig as Config} from './spec.ts';

const id = 'complex-plane-segments';
export class ComplexPlaneSegmentsGenerator implements ProblemGenerator<ComplexPlaneSegmentProblem, Config> {
    readonly type = 'arithmetic' as const;
    readonly schema = ComplexPlaneSegmentsGeneratorSchema;
    generate(config: Config): {data: ComplexPlaneSegmentProblem} {
        validateConfigFields(id, config, ['quantity']);
        const {quantity} = config;
        if (quantity !== 'midpoint' && quantity !== 'distance') throw new GeneratorValidationError(id, 'Choose a complex segment measure.');
        const start = {real: pick([-5, -4, -3, -2]), imaginary: pick([2, 3, 4, 5])};
        const end = {real: pick([2, 3, 4, 5]), imaginary: pick([-4, -3, -2, 2, 3, 4])};
        return {data: complexPlaneSegment(quantity, start, end)};
    }
}
export default new ComplexPlaneSegmentsGenerator();
