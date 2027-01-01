import {validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {EquationMethodConstraintsProblem} from '../../../types/equation-method-problems.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {affineScalar} from '../../../types/problem-guards/algebra-affine.ts';
import {EquationMethodConstraintsGeneratorSchema, type EquationMethodConstraintsGeneratorConfig as Config} from './spec.ts';

const id = 'equation-method-constraints';
const pick = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;

export class EquationMethodConstraintsGenerator implements ProblemGenerator<EquationMethodConstraintsProblem, Config> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = EquationMethodConstraintsGeneratorSchema;

    generate(config: Config): ProblemStub<EquationMethodConstraintsProblem> {
        validateConfigFields(id, config, []);
        const anchor = pick([-4, -3, -2, -1, 0, 1, 2, 3, 4]);
        const rootInTrials = pick([true, false]);
        const shift = rootInTrials ? 0 : pick([-1, 1]);
        const leftSlope = pick([1, 2]), rightSlope = leftSlope - 3;
        const leftIntercept = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
        const numerator = 3 * anchor + shift;
        return {data: {
            kind: id,
            sides: [{slope: leftSlope, intercept: leftIntercept}, {slope: rightSlope, intercept: leftIntercept + numerator}],
            trials: [anchor - 1, anchor, anchor + 1],
            graphStep: 0.5,
            exactRoot: affineScalar(BigInt(numerator), 3n)
        }};
    }
}
