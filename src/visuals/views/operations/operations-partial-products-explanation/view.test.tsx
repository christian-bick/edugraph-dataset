import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {MultiDigitMultiplicationGenerator} from '../../../../generators/arithmetic/multi-digit-multiplication/generator.ts';
import {createCanonicalNumericRange} from '../../../../lib/canonical-numeric-range.ts';
import {setSeed} from '../../../../lib/random.ts';
import {formatStandardNumeral} from '../../../../lib/whole-number-notation.ts';
import type {MultiDigitMultiplicationProblem} from '../../../../types/problems.ts';
import {OperationsPartialProductsExplanationCore} from './view.tsx';

const generator = new MultiDigitMultiplicationGenerator();

function render(data: MultiDigitMultiplicationProblem, isSolutionView: boolean): string {
    return renderToStaticMarkup(<OperationsPartialProductsExplanationCore config={{}} payload={{
        viewId: 'operations-partial-products-explanation',
        problem: {type: 'arithmetic', data, labels: []},
        targetLabels: [], seed: 1, isSolutionView
    }} />);
}

describe('partial-products explanation view', () => {
    it.each([
        ['one-by-two', 1000], ['one-by-three', 10000], ['one-by-four', 100000], ['two-by-two', 10000]
    ] as const)('shows the complete %s calculation and withholds only the reasoning', (operandDigitProfile, upper) => {
        setSeed(42);
        const {data} = generator.generate({operandDigitProfile, range: createCanonicalNumericRange(upper)});
        const question = render(data, false);
        const solution = render(data, true);
        const total = formatStandardNumeral(data.product);
        for (const markup of [question, solution]) {
            expect(markup).toContain(`${formatStandardNumeral(data.largestOperand)} × ${data.smallestOperand} = ${total}`);
            const sum = data.partialProducts.map(({product}) => formatStandardNumeral(product)).join(' + ');
            expect(markup).toContain(`${sum} = ${total}`);
            for (const {largestPart, smallestPart, product} of data.partialProducts) {
                expect(markup).toContain(`${formatStandardNumeral(largestPart.value)} × ${smallestPart.value} = ${formatStandardNumeral(product)}`);
            }
        }
        expect(question).toContain('Explain in words why adding the partial products gives the full product.');
        expect(question).not.toContain('fill the rectangle with no gaps or overlaps');
        expect(solution).toContain('fill the rectangle with no gaps or overlaps');
        expect(solution).toContain('product once gives the full product.');
    });

    it('rejects a one-cell model without a partition', () => {
        const {data} = generator.generate({operandDigitProfile: 'one-by-one', range: createCanonicalNumericRange(100)});
        expect(() => render(data, false)).toThrow('Expected a factor partition with at least two partial products.');
    });
});
