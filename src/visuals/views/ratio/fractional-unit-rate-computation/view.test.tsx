import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {FractionalUnitRateComputationCore} from './view.tsx';

const payload: ViewRenderPayload<'fractional-unit-rate-computation'> = {
    viewId: 'fractional-unit-rate-computation',
    problem: {
        type: 'arithmetic',
        labels: [],
        data: {
            kind: 'unit-rate',
            context: 'speed',
            antecedent: {name: 'distance', unit: 'kilometers', value: {numerator: 3, denominator: 4}},
            consequent: {name: 'time', unit: 'hours', value: {numerator: 1, denominator: 2}},
            unitRate: {numerator: 3, denominator: 2},
            scaleFactor: {numerator: 2, denominator: 1},
            scaled: {antecedent: {numerator: 3, denominator: 2}, consequent: {numerator: 1, denominator: 1}}
        }
    },
    targetLabels: [],
    seed: 1,
    isSolutionView: false
};

describe('fractional unit-rate computation', () => {
    it('shows both fractional measurements and leaves the work and answer to the learner', () => {
        const question = renderToStaticMarkup(<FractionalUnitRateComputationCore payload={payload} />);
        expect(question).toContain('3/4 kilometers');
        expect(question).toContain('1/2 hours');
        expect(question).toContain('corresponds to 1 hour');
        expect(question).toContain('3/4 kilometers : 1/2 hours = ? : 1 hour');
        expect(question).not.toContain('3/2 kilometers');
        expect(question).not.toContain('Divide both amounts');
    });

    it('shows the fraction division, matching per-one calculation and unit rate', () => {
        const solution = renderToStaticMarkup(
            <FractionalUnitRateComputationCore payload={{...payload, isSolutionView: true}} />
        );
        expect(solution).toContain('3/4 divided by 1/2');
        expect(solution).toContain('1/2 ÷ 1/2 = 1');
        expect(solution).toContain('3/2 kilometers of distance for every 1 hour of time');
    });

    it('keeps the lengths in their original order when the units agree', () => {
        const {problem} = payload;
        const data = {
            ...problem.data,
            context: 'length' as const,
            antecedent: {...problem.data.antecedent, name: 'blue ribbon', unit: 'meters'},
            consequent: {...problem.data.consequent, name: 'red ribbon', unit: 'meters'}
        };
        const solution = renderToStaticMarkup(
            <FractionalUnitRateComputationCore payload={{...payload, problem: {...problem, data}, isSolutionView: true}} />
        );
        expect(solution).toMatch(/blue ribbon[\s\S]*3\/4 meters[\s\S]*red ribbon[\s\S]*1\/2 meters/);
        expect(solution).toContain('3/2 meters of blue ribbon for every 1 meter of red ribbon');
    });

    it('rejects a scaled pair whose second quantity is not one', () => {
        const {problem} = payload;
        const data = {...problem.data, scaleFactor: {numerator: 1, denominator: 1},
            scaled: {antecedent: problem.data.antecedent.value, consequent: problem.data.consequent.value}};
        expect(() => renderToStaticMarkup(<FractionalUnitRateComputationCore payload={{...payload, problem: {...problem, data}}} />))
            .toThrow('Expected two fractional measurements and their equivalent per-one ratio.');
    });
});
