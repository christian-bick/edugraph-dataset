import {validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {PolynomialSide} from '../../../types/equation-method-problems.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {evaluatePolynomialSide} from '../../../types/problem-guards/quadratic-function-intersections.ts';
import type {QuadraticEquationMethodConstraintsProblem} from '../../../types/problems.ts';
import {QuadraticEquationMethodConstraintsGeneratorSchema, type QuadraticEquationMethodConstraintsGeneratorConfig as Config} from './spec.ts';

const id = 'quadratic-equation-method-constraints';
const pick = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;
const graphStep = 0.5;

export class QuadraticEquationMethodConstraintsGenerator implements ProblemGenerator<QuadraticEquationMethodConstraintsProblem, Config> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = QuadraticEquationMethodConstraintsGeneratorSchema;

    generate(config: Config): ProblemStub<QuadraticEquationMethodConstraintsProblem> {
        validateConfigFields(id, config, []);
        const center = pick([-4, -3, -2, -1, 0, 1, 2, 3, 4]);
        const exactTrials = pick([true, false]);
        const level = exactTrials ? pick([1, 4, 9]) : pick([2, 3, 5, 6, 7]);
        const linear = pick([-2, -1, 1, 2]), constant = pick([-4, -2, -1, 1, 2, 4]);
        const sides = [
            {square: 1, slope: linear - 2 * center, intercept: center ** 2 + constant},
            {square: 0, slope: linear, intercept: constant + level}
        ] as const satisfies readonly [PolynomialSide, PolynomialSide];
        const radius = Math.sqrt(level);
        const roots = [center - radius, center + radius] as const;
        const inputs = exactTrials ? [roots[0], center, roots[1]] : [center - 3, center - 1, center + 1, center + 3];
        const trialRows = inputs.map(x => ({x, f: evaluatePolynomialSide(sides[0], x), g: evaluatePolynomialSide(sides[1], x)}));
        const bracket = (x: number) => {
            const lower = Math.floor(x / graphStep) * graphStep;
            return [lower, lower + graphStep] as const;
        };
        return {data: {kind: id, sides, center, level, trialRows, graphStep, roots: exactTrials
            ? {kind: 'integer-pair', inputs: roots}
            : {kind: 'irrational-pair', graphIntervals: [bracket(roots[0]), bracket(roots[1])]}
        }};
    }
}
