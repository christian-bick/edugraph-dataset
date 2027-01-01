import {validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {EverydayFunctionRecordsProblem} from '../../../types/problems.ts';
import {type EverydayFunctionRecordsGeneratorConfig, EverydayFunctionRecordsGeneratorSchema} from './spec.ts';

const GENERATOR_ID = 'everyday-function-records';
const contexts = ['ticket-purchase', 'poster-order', 'supply-crate'] as const;

export class EverydayFunctionRecordsGenerator implements ProblemGenerator<
    EverydayFunctionRecordsProblem, EverydayFunctionRecordsGeneratorConfig
> {
    readonly type: AbstractProblem['type'] = 'arithmetic';
    readonly schema = EverydayFunctionRecordsGeneratorSchema;

    generate(config: EverydayFunctionRecordsGeneratorConfig): ProblemStub<EverydayFunctionRecordsProblem> {
        validateConfigFields(GENERATOR_ID, config, []);
        const context = contexts[Math.floor(random() * contexts.length)]!;
        const fixedAmount = context === 'ticket-purchase' ? 0 : 1 + Math.floor(4 * random());
        const amountPerItem = (context === 'ticket-purchase' ? 3 : 2) + Math.floor(2 * random());
        const records = Array.from({length: 5}, (_, index) => {
            const x = index + 1;
            return {x, y: fixedAmount + amountPerItem * x};
        });
        return {data: {kind: GENERATOR_ID, context, fixedAmount, amountPerItem, records}};
    }
}
