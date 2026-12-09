import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {LiteralFormulaProblem} from '../../../types/problems.ts';
import {LiteralFormulasGeneratorSchema, type LiteralFormulasGeneratorConfig} from './spec.ts';

type ProductFormula = Readonly<{
    name: string; output: string; factor: string; subject: string; nonzero: boolean;
}>;

const products: readonly ProductFormula[] = [
    {name: 'Ohm’s law', output: 'V', factor: 'I', subject: 'R', nonzero: false},
    {name: 'Ohm’s law', output: 'V', factor: 'R', subject: 'I', nonzero: true},
    {name: 'Force and acceleration', output: 'F', factor: 'm', subject: 'a', nonzero: true},
    {name: 'Displacement at constant velocity', output: 'd', factor: 'v', subject: 't', nonzero: false}
];

function isolateProduct({name, output, factor, subject, nonzero}: ProductFormula): LiteralFormulaProblem {
    const nonzeroBranch = {
        condition: `${factor} ≠ 0`,
        result: `${subject} = ${output}/${factor}`,
        reason: `Divide both sides by ${factor}. Multiplication by ${factor} reverses that step.`
    };
    const zeroBranches = [
        {condition: `${factor} = 0 and ${output} = 0`, result: `Every real ${subject} works.`,
            reason: `The starting equation is 0 = 0 for every ${subject}.`},
        {condition: `${factor} = 0 and ${output} ≠ 0`, result: 'There is no solution.',
            reason: `The product on the right is zero for every ${subject}.`}
    ];
    return {
        name, equation: `${output} = ${factor}${subject}`, subject,
        domain: nonzero ? `${factor} is nonzero and the symbols are real.` : 'All symbols are real.',
        transformation: nonzero
            ? `The domain already guarantees a nonzero divisor ${factor}.`
            : `Separate the case ${factor} = 0 before dividing by ${factor}.`,
        branches: nonzero ? [nonzeroBranch] : [nonzeroBranch, ...zeroBranches]
    };
}

const sums: readonly LiteralFormulaProblem[] = [
    {
        name: 'Perimeter of a rectangle', equation: 'P = 2(ℓ + w)', subject: 'w',
        domain: 'For a rectangle, ℓ > 0 and w > 0.',
        transformation: 'Divide by 2 to get P/2 = ℓ + w, then subtract ℓ from each side.',
        branches: [
            {condition: 'P > 2ℓ and ℓ > 0', result: 'w = P/2 − ℓ',
                reason: 'Substitution gives the original perimeter and a positive width.'},
            {condition: 'P ≤ 2ℓ and ℓ > 0', result: 'There is no positive width.',
                reason: 'The only algebraic value is zero or negative.'}
        ]
    },
    {
        name: 'Fahrenheit and Celsius', equation: 'F = (9/5)C + 32', subject: 'C',
        domain: 'Use the conversion relation for real values.',
        transformation: 'Subtract 32 from both sides to get F − 32 = (9/5)C.',
        branches: [{condition: 'Every real F', result: 'C = (5/9)(F − 32)',
            reason: 'Multiply by 5/9 to reverse multiplication by the nonzero factor 9/5.'}]
    },
    {
        name: 'Change in temperature', equation: 'ΔT = T₂ − T₁', subject: 'T₁',
        domain: 'The temperatures and their difference are real.',
        transformation: 'Add T₁ to both sides to get ΔT + T₁ = T₂, then subtract ΔT.',
        branches: [{condition: 'Every real ΔT and T₂', result: 'T₁ = T₂ − ΔT',
            reason: 'Both additions and subtractions can be reversed for all real values.'}]
    }
];

export class LiteralFormulasGenerator implements ProblemGenerator<LiteralFormulaProblem, LiteralFormulasGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = LiteralFormulasGeneratorSchema;

    generate() {
        const index = Math.floor(random() * (products.length + sums.length));
        return {data: index < products.length ? isolateProduct(products[index]!) : sums[index - products.length]!};
    }
}

export default new LiteralFormulasGenerator();
