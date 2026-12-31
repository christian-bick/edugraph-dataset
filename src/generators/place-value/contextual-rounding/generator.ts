import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ContextualRoundingProblem} from '../../../types/problems.ts';
import {type ContextualRoundingGeneratorConfig, ContextualRoundingGeneratorSchema, spec} from './spec.ts';

const anchors = [200, 300, 400, 500, 700, 800] as const;
const tensOffsets = [17, 18, 19, 21, 22, 23, 77, 78, 79, 81, 82, 83] as const;
const hundredsOffsets = [6, 7, 8, 9, 91, 92, 93, 94] as const;
// Whole-number rounding must exceed the tolerance in the decimal profile.
const decimalAnchorOffsets = [200, 400, 600, 700] as const;

function choose<T>(values: readonly T[]): T {
    return values[Math.floor(random() * values.length)]!;
}

export class ContextualRoundingGenerator implements ProblemGenerator<ContextualRoundingProblem, ContextualRoundingGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'arithmetic';
    readonly schema = ContextualRoundingGeneratorSchema;
    readonly spec = spec;

    generate(config: ContextualRoundingGeneratorConfig): ProblemStub<ContextualRoundingProblem> {
        validateConfigFields('contextual-rounding', config, ['profile']);
        const {profile} = config;
        if (profile !== 'integer' && profile !== 'decimal') {
            throw new GeneratorValidationError('contextual-rounding', 'Expected an integer or decimal precision profile.');
        }

        const allowHundreds = random() < 0.5;
        const offset = choose(allowHundreds ? hundredsOffsets : tensOffsets);
        const smallestTolerance = allowHundreds ? Math.min(offset, 100 - offset) : 3;
        const tolerance = smallestTolerance + Math.floor(random() * 3);
        const anchor = choose(anchors);
        const unitsPerWhole = profile === 'integer' ? 1 : 1000;
        const quantity = anchor * unitsPerWhole + offset + (profile === 'decimal' ? choose(decimalAnchorOffsets) : 0);
        return {data: {kind: 'contextual-rounding', quantity, tolerance, unitsPerWhole, places: [10, 100]}};
    }
}
