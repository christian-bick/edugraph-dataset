import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ElementaryRadicalProblem} from '../../../types/problems.ts';
import {ElementaryRadicalRelationsGeneratorSchema, type ElementaryRadicalRelationsGeneratorConfig} from './spec.ts';

const ID = 'elementary-radical-relations';
const pick = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;

export class ElementaryRadicalRelationsGenerator implements ProblemGenerator<ElementaryRadicalProblem, ElementaryRadicalRelationsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = ElementaryRadicalRelationsGeneratorSchema;

    generate(config: ElementaryRadicalRelationsGeneratorConfig): ProblemStub<ElementaryRadicalProblem> {
        validateConfigFields(ID, config, ['domain']);
        const index = config.domain === 'negative-cube' ? 3 : pick([2, 3] as const);
        if (config.domain === 'zero' || config.domain === 'negative-cube' || config.domain === 'positive-power') {
            const value = config.domain === 'zero' ? 0 : config.domain === 'negative-cube' ? pick([-3, -4])
                : index === 2 ? pick([4, 5, 6, 7, 8, 9]) : pick([3, 4]);
            return {data: {kind: 'perfect-power-root', index, radicand: value ** index, value}};
        }
        if (config.domain === 'rational-equations') {
            const [numerator, denominator] = pick([[2, 1], [5, 2], [9, 4], [27, 8], [4, 5], [2, 3]] as const);
            return {data: {kind: 'power-equation', index, numerator, denominator}};
        }
        throw new GeneratorValidationError(ID, 'Expected a supported root domain.');
    }
}
