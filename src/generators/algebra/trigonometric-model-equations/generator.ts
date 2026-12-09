import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {TrigonometricModelEquationProblem} from '../../../types/problems.ts';
import {trigModelEvidence} from '../../../types/trigonometric-model-problems.ts';
import {TrigonometricModelEquationsGeneratorSchema, type TrigonometricModelEquationsGeneratorConfig as Config} from './spec.ts';

const choose = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)]!;
export class TrigonometricModelEquationsGenerator implements ProblemGenerator<TrigonometricModelEquationProblem, Config> {
    readonly type = 'arithmetic' as const;
    readonly schema = TrigonometricModelEquationsGeneratorSchema;
    generate(config: Config) {
        validateConfigFields('trigonometric-model-equations', config, ['family', 'relation']);
        const {family, relation} = config;
        if (!family || !['sine', 'cosine', 'tangent'].includes(family) || !relation || !['inverse-equation', 'numerical-value', 'solution-set'].includes(relation)) {
            throw new GeneratorValidationError('trigonometric-model-equations', 'Expected a supported function and mathematical relation.');
        }
        const ratio = choose([[1, 3], [2, 5], [3, 5], [3, 4]] as const), amplitude = ratio[1] * choose([1, 2, 3]);
        const baseline = family === 'tangent' ? 0 : amplitude + choose([2, 3, 5]);
        const index = Math.floor(random() * (family === 'tangent' ? 2 : 4));
        return {data: trigModelEvidence(family, choose([6, 8, 10, 12, 15]), amplitude, baseline, ratio, index, choose([1, 2] as const))};
    }
}
