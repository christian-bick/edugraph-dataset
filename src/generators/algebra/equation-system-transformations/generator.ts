import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {EquationSystemTransformationProblem} from '../../../types/problems.ts';
import type {LinearEquationResidual} from '../../../types/equation-system-transformation-problems.ts';
import {EquationSystemTransformationsGeneratorSchema, type EquationSystemTransformationsGeneratorConfig} from './spec.ts';

const nonzero = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5] as const;
const constants = [-8, -5, -3, 0, 3, 5, 8] as const;
const pick = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;
const residual = (): LinearEquationResidual => [pick(nonzero), pick(nonzero), pick(constants)];

export class EquationSystemTransformationsGenerator
    implements ProblemGenerator<EquationSystemTransformationProblem, EquationSystemTransformationsGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = EquationSystemTransformationsGeneratorSchema;

    generate() {
        const retained = residual();
        const original = residual();
        const multiplier = pick(nonzero);
        const replacement: LinearEquationResidual = [
            original[0] + multiplier * retained[0],
            original[1] + multiplier * retained[1],
            original[2] + multiplier * retained[2]
        ];
        return {data: {retained, original, multiplier, replacement}};
    }
}

export default new EquationSystemTransformationsGenerator();
