import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {buildLocusIntersectionConstraints} from '../../../types/problem-guards/locus-intersection-constraints.ts';
import type {LocusIntersectionConstraintsProblem} from '../../../types/problems.ts';
import {LocusIntersectionConstraintsGeneratorSchema, type LocusIntersectionConstraintsGeneratorConfig as Config} from './spec.ts';

const id = 'locus-intersection-constraints';
const pick = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;

export class LocusIntersectionConstraintsGenerator implements ProblemGenerator<LocusIntersectionConstraintsProblem, Config> {
    type: AbstractProblem['type'] = 'shape';
    schema = LocusIntersectionConstraintsGeneratorSchema;

    generate(config: Config): ProblemStub<LocusIntersectionConstraintsProblem> {
        validateConfigFields(id, config, ['arrangement']);
        if (config.arrangement === 'line-circle') {
            const distance = pick([2, 3, 4, 5, 6, 7, 8, 9]);
            const initialRadius = distance + pick([-1, 0, 1, 2]);
            return {data: buildLocusIntersectionConstraints({arrangement: config.arrangement, distance}, initialRadius)};
        }
        if (config.arrangement !== 'two-circles') throw new GeneratorValidationError(id, 'Choose a line and circle or two circles.');
        const distance = pick([4, 5, 6, 7, 8]);
        const fixedRadius = distance + pick([-3, -2, 2, 3]);
        const initialRadius = Math.abs(distance - fixedRadius) + pick([-1, 0, 1, 2]);
        return {data: buildLocusIntersectionConstraints({arrangement: config.arrangement, distance, fixedRadius}, initialRadius)};
    }
}
