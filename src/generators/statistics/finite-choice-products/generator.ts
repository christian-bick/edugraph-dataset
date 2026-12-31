import type {FiniteChoiceProductContext} from '../../../types/finite-choice-product.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {availableChoiceGroups, choiceGroupSizes, finiteChoiceProduct} from '../../../types/problem-guards/finite-choice-product.ts';
import type {FiniteChoiceProductProblem} from '../../../types/problems.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {type FiniteChoiceProductsGeneratorConfig, FiniteChoiceProductsGeneratorSchema} from './spec.ts';

const contexts = Object.keys(availableChoiceGroups) as FiniteChoiceProductContext[];

function chooseOptions(pool: readonly string[], count: number): string[] {
    const remaining = [...pool];
    return Array.from({length: count}, () => remaining.splice(randomInteger(0, remaining.length - 1), 1)[0]!);
}

export class FiniteChoiceProductsGenerator implements ProblemGenerator<FiniteChoiceProductProblem, FiniteChoiceProductsGeneratorConfig> {
    readonly type = 'statistics' as const;
    readonly schema = FiniteChoiceProductsGeneratorSchema;

    generate(): ProblemStub<FiniteChoiceProductProblem> {
        const context = pick(contexts);
        const [first, second] = availableChoiceGroups[context];
        const [rows, columns] = pick(choiceGroupSizes);
        return {data: finiteChoiceProduct(context, [chooseOptions(first, rows), chooseOptions(second, columns)])};
    }
}
