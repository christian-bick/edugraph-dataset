import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {IntegralRegionProblem} from '../../../types/integral-region-boundaries.ts';
import {type IntegralRegionBoundariesGeneratorConfig, IntegralRegionBoundariesGeneratorSchema} from './spec.ts';

const id = 'integral-region-boundaries';
const integer = (low: number, high: number) => low + Math.floor(random() * (high - low + 1));

export class IntegralRegionBoundariesGenerator implements ProblemGenerator<IntegralRegionProblem, IntegralRegionBoundariesGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = IntegralRegionBoundariesGeneratorSchema;

    generate(config: IntegralRegionBoundariesGeneratorConfig): ProblemStub<IntegralRegionProblem> {
        validateConfigFields(id, config, ['profile']);
        const {profile} = config;
        if (profile === 'area') {
            const center = integer(-2, 2), halfWidth = integer(1, 2), level = integer(-2, 2), factor = integer(1, 3);
            return {data: {profile, center, halfWidth, level, factor, intersections: [center - halfWidth, center, center + halfWidth],
                lobeArea: factor * halfWidth ** 4 / 4}};
        }
        if (profile === 'volume') {
            const end = integer(2, 5), outerStart = integer(2, 5), inner = integer(0, outerStart - 1);
            return {data: {profile, end, outerStart, inner,
                piCoefficientNumerator: (end + outerStart) ** 3 - outerStart ** 3 - 3 * inner ** 2 * end}};
        }
        throw new GeneratorValidationError(id, 'Choose bounded area or revolution about the x-axis.');
    }
}
