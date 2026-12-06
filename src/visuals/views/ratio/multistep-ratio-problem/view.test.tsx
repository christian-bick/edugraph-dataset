import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {MultistepRatioProblem} from '../../../../types/problems.ts';
import {MultistepRatioProblemCore} from './view.tsx';

const viewId = 'multistep-ratio-problem';
const data: MultistepRatioProblem = {
    kind: 'multistep-ratio',
    unit: 'cups',
    firstBatchTotal: {numerator: 10, denominator: 1},
    firstBatchUnitPart: {numerator: 2, denominator: 1},
    secondBatchScale: {numerator: 3, denominator: 4},
    ingredients: [
        {name: 'apple juice', parts: 2, firstBatchAmount: {numerator: 4, denominator: 1}, secondBatchAmount: {numerator: 3, denominator: 1}},
        {name: 'water', parts: 3, firstBatchAmount: {numerator: 6, denominator: 1}, secondBatchAmount: {numerator: 9, denominator: 2}}
    ]
};

function renderBatch(isSolutionView: boolean, problemData = data) {
    const payload: ViewRenderPayload<typeof viewId> = {
        viewId,
        problem: {type: 'arithmetic', labels: [], data: problemData},
        seed: 1,
        targetLabels: [],
        isSolutionView
    };
    return renderToStaticMarkup(<MultistepRatioProblemCore payload={payload} />);
}

describe('multistep ratio mixture problem', () => {
    it('puts all givens in the story and withholds the worked amounts', () => {
        const question = renderBatch(false);
        expect(question).toContain('2 parts of apple juice for every 3 parts of water');
        expect(question).toContain('10 cups');
        expect(question).toContain('3/4 times as large');
        expect(question).toContain('How much of each ingredient is needed in each batch?');
        expect(question).not.toContain('<table');
        expect(question).not.toContain('9/2 cups');
    });

    it('shows both stages and the preserved ratio in ingredient order', () => {
        const solution = renderBatch(true);
        expect(solution).toContain('10 ÷ (2 + 3) = 2 cups');
        expect(solution).toContain('2 × 2 = 4 cups');
        expect(solution).toContain('3 × 2 = 6 cups');
        expect(solution).toContain('4 × 3/4 = 3 cups');
        expect(solution).toContain('6 × 3/4 = 9/2 cups');
        expect(solution).toContain('2 : 3 = 4 : 6 = 3 : 9/2');
    });

    it('rejects a second batch that scales the ingredients differently', () => {
        const scaledIncorrectly = {...data.ingredients[0], secondBatchAmount: {numerator: 2, denominator: 1}};
        expect(() => renderBatch(true, {...data, ingredients: [scaledIncorrectly, data.ingredients[1]]}))
            .toThrow('a second batch at the same ratio');
    });
});
