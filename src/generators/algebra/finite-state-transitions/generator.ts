import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {FiniteStateTransitionModel} from '../../../types/finite-state-transition.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {affineScalar} from '../../../types/problem-guards/algebra-affine.ts';
import {invariantDistribution, limitingMatrix, predictMatrixPower} from '../../../types/problem-guards/finite-state-transition.ts';
import type {FiniteStateTransitionProblem} from '../../../types/problems.ts';
import {FiniteStateTransitionsGeneratorSchema, type FiniteStateTransitionsGeneratorConfig as Config} from './spec.ts';

const id = 'finite-state-transitions';
const index = (count: number) => Math.floor(random() * count);
const pick = <T>(values: readonly T[]): T => values[index(values.length)]!;
function communicating(resolution = 4): Extract<FiniteStateTransitionModel, {family: 'communicating'}> {
    return {family: 'communicating', resolution, outward: 1 + index(resolution - 1), inward: 1 + index(resolution - 1)};
}
function nonperiodic() {
    if (index(2)) return communicating();
    const [toFirst, toLast] = pick([[1, 1], [1, 2], [2, 1]] as const);
    return {family: 'absorbing', toFirst, toLast} as const;
}

export class FiniteStateTransitionsGenerator implements ProblemGenerator<FiniteStateTransitionProblem, Config> {
    type: AbstractProblem['type'] = 'statistics';
    schema = FiniteStateTransitionsGeneratorSchema;

    generate(config: Config): ProblemStub<FiniteStateTransitionProblem> {
        validateConfigFields(id, config, ['profile']);
        switch (config.profile) {
            case 'power': {
                const model = nonperiodic();
                const weights = model.family === 'absorbing' ? pick([[1, 2, 1], [0, 3, 1], [1, 3, 0], [0, 4, 0]])
                    : pick([[4, 0], [3, 1], [2, 2], [1, 3], [0, 4]]);
                const initial = weights.map(weight => affineScalar(BigInt(weight), 4n));
                return {data: predictMatrixPower(model, initial, 2 + index(3), index(weights.length))};
            }
            case 'limit': {
                const model = nonperiodic();
                const size = model.family === 'absorbing' ? 3 : 2;
                return {data: limitingMatrix(model, [index(size), index(size)])};
            }
            case 'invariant':
                return {data: invariantDistribution(index(3) ? communicating(4 + index(5)) : {family: 'swap'})};
            default: throw new GeneratorValidationError(id, 'Choose matrix power, limiting matrix or invariant distribution.');
        }
    }
}
