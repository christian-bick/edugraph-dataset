import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {EverydayQuantityPair, EverydayQuantityRuleProblem} from '../../../types/everyday-quantity-rules.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {type EverydayQuantityRulesGeneratorConfig, EverydayQuantityRulesGeneratorSchema} from './spec.ts';

const GENERATOR_ID = 'everyday-quantity-rules';
const directContexts = ['notebook-price', 'sticker-packs'] as const;
const contexts = [...directContexts, 'weekly-savings', 'library-shelf'] as const;
const integer = (minimum: number, maximum: number) => minimum + Math.floor(random() * (maximum - minimum + 1));

export class EverydayQuantityRulesGenerator implements ProblemGenerator<EverydayQuantityRuleProblem, EverydayQuantityRulesGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = EverydayQuantityRulesGeneratorSchema;

    generate(config: EverydayQuantityRulesGeneratorConfig): ProblemStub<EverydayQuantityRuleProblem> {
        validateConfigFields(GENERATOR_ID, config, ['profile']);
        if (config.profile !== 'paired-dependence' && config.profile !== 'scaling') {
            throw new GeneratorValidationError(GENERATOR_ID, 'Choose a supported everyday dependence profile.');
        }

        const availableContexts = config.profile === 'scaling' ? directContexts : contexts;
        const context = availableContexts[integer(0, availableContexts.length - 1)]!;
        const firstInput = integer(3, 5);
        const amountPerInput = integer(4, 6);
        const kind = 'everyday-quantity-rule' as const;
        const pair = (input: number, initialOutput: number): EverydayQuantityPair =>
            ({input, output: amountPerInput * input + initialOutput});
        const pairsFor = (initialOutput: number): EverydayQuantityRuleProblem['pairs'] =>
            [pair(firstInput, initialOutput), pair(firstInput + 1, initialOutput),
                pair(firstInput + 2, initialOutput), pair(firstInput + 3, initialOutput)];

        if (context === 'weekly-savings' || context === 'library-shelf') {
            const initialOutput = integer(2, 12);
            return {data: {kind, context, amountPerInput, initialOutput, pairs: pairsFor(initialOutput)}};
        }
        const pairs = pairsFor(0);
        if (config.profile === 'paired-dependence') {
            return {data: {kind, context, amountPerInput, initialOutput: 0, pairs}};
        }
        const reference = pairs[0];
        const factor = integer(3, Math.min(4, Math.floor(100 / reference.output)));
        const scaling = {reference, factor, target: pair(reference.input * factor, 0)};
        return {data: {kind, context, amountPerInput, initialOutput: 0, pairs, scaling}};
    }
}
