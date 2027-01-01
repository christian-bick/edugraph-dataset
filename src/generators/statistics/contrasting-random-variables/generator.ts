import {contrastingRandomQuantities} from '../../../types/contrasting-random-variables.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ContrastingRandomVariablesProblem} from '../../../types/problems.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {ContrastingRandomVariablesGeneratorSchema,
    type ContrastingRandomVariablesGeneratorConfig as Config} from './spec.ts';

export class ContrastingRandomVariablesGenerator implements ProblemGenerator<ContrastingRandomVariablesProblem, Config> {
    type: AbstractProblem['type'] = 'statistics';
    schema = ContrastingRandomVariablesGeneratorSchema;

    generate(): ProblemStub<ContrastingRandomVariablesProblem> {
        const presetCount = randomInteger(4, 7);
        const offsets = Array.from({length: presetCount}, (_, index) => index);
        const first = pick(offsets);
        const second = pick(offsets.filter(offset => offset !== first));
        const third = pick(offsets.filter(offset => offset !== first && offset !== second));
        return {data: {
            kind: 'contrasting-random-variables', quantity: pick(contrastingRandomQuantities),
            firstPresetTenths: randomInteger(18, 83), presetCount,
            recordedPresetOffsets: [first, second, third, pick(offsets)]
        }};
    }
}
