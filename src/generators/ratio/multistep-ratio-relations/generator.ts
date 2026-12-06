import {validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {MultistepRatioProblem} from '../../../types/problems.ts';
import {pick, rational} from '../helpers.ts';
import {batchScales, batchTotals, ratioParts} from './numeric-domain.ts';
import {MultistepRatioRelationsGeneratorSchema, type MultistepRatioRelationsGeneratorConfig} from './spec.ts';

const recipes = [
    {ingredients: ['orange juice', 'cranberry juice'], unit: 'cups'},
    {ingredients: ['lemonade', 'iced tea'], unit: 'cups'},
    {ingredients: ['apple juice', 'grape juice'], unit: 'liters'},
    {ingredients: ['pineapple juice', 'coconut water'], unit: 'liters'}
] as const;

export class MultistepRatioRelationsGenerator implements ProblemGenerator<MultistepRatioProblem, MultistepRatioRelationsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = MultistepRatioRelationsGeneratorSchema;

    generate(config: MultistepRatioRelationsGeneratorConfig): ProblemStub<MultistepRatioProblem> {
        validateConfigFields('multistep-ratio-relations', config, []);
        const recipe = pick(recipes);
        const [firstParts, secondParts] = pick(ratioParts);
        const firstBatchTotal = rational(pick(batchTotals));
        const firstBatchUnitPart = rational(firstBatchTotal.numerator, firstParts + secondParts);
        const [scaleNumerator, scaleDenominator] = pick(batchScales);
        const secondBatchScale = rational(scaleNumerator, scaleDenominator);

        const ingredient = (name: string, parts: number): MultistepRatioProblem['ingredients'][number] => {
            const firstBatchAmount = rational(parts * firstBatchUnitPart.numerator, firstBatchUnitPart.denominator);
            const secondBatchAmount = rational(firstBatchAmount.numerator * secondBatchScale.numerator,
                firstBatchAmount.denominator * secondBatchScale.denominator);
            return {name, parts, firstBatchAmount, secondBatchAmount};
        };
        return {data: {
            kind: 'multistep-ratio',
            unit: recipe.unit,
            firstBatchTotal,
            firstBatchUnitPart,
            secondBatchScale,
            ingredients: [
                ingredient(recipe.ingredients[0], firstParts),
                ingredient(recipe.ingredients[1], secondParts)
            ]
        }};
    }
}
