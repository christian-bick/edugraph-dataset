import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ProportionalDependencePairProblem} from '../../../types/proportional-dependence-pair.ts';
import {type ProportionalDependencePairsGeneratorConfig, ProportionalDependencePairsGeneratorSchema} from './spec.ts';

const inputOptions = [[2, 4, 8], [2, 3, 6], [3, 4, 6], [2, 4, 6]] as const;

export class ProportionalDependencePairsGenerator implements ProblemGenerator<ProportionalDependencePairProblem, ProportionalDependencePairsGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = ProportionalDependencePairsGeneratorSchema;

    generate(): ProblemStub<ProportionalDependencePairProblem> {
        const [first, second, third] = inputOptions[Math.floor(random() * inputOptions.length)]!;
        const rate = 3 + Math.floor(random() * 5);
        const product = (third === 8 ? 8 : 12) * (3 + Math.floor(random() * 4));
        return {data: {kind: 'proportional-dependence-pair', inverseFirst: random() < 0.5,
            direct: {rate, rows: [[first, first * rate], [second, second * rate], [third, third * rate]]},
            inverse: {product, rows: [[first, product / first], [second, product / second], [third, product / third]]}}};
    }
}
