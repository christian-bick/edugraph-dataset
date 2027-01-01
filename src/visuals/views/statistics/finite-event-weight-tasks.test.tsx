import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {FiniteEventWeightsGenerator} from '../../../generators/statistics/finite-event-weights/generator.ts';
import {evaluateEventWeightFormula, eventWeightFormula} from './event-weight-formula.ts';
import {ProbabilityFormulaCore} from './probability-formula/view.tsx';
import {SimpleEventSumCore} from './simple-event-sum/view.tsx';

const generator = new FiniteEventWeightsGenerator();
it.each(['uniform', 'weighted'] as const)('shows mode-specific written work and actual worksheet cells for %s', profile => {
    const {data} = generator.generate({profile});
    const payload = {
        problem: {type: 'statistics' as const, data, labels: []}, targetLabels: [], seed: 1
    };
    const sheet = (solved: boolean) => renderToStaticMarkup(<ProbabilityFormulaCore
        payload={{...payload, viewId: 'probability-formula', isSolutionView: solved}} />);
    const written = (solved: boolean) => renderToStaticMarkup(<SimpleEventSumCore
        payload={{...payload, viewId: 'simple-event-sum', isSolutionView: solved}} />);
    const formula = eventWeightFormula(data);
    expect(sheet(false)).toContain('data-cell="C2"');
    expect(sheet(false)).not.toContain(formula);
    expect(sheet(true)).toContain(formula);
    expect(sheet(true).match(/selected-probability-cell/g)).toHaveLength(data.event.outcomeNumbers.length);
    expect(sheet(true)).toContain(String(data.event.totalWeight / data.totalWeight));
    expect(written(false)).not.toContain('event-weight-work');
    expect(written(true)).toContain('event-weight-work');
});

it('evaluates individual references, ranges and sums from the numeric outcome column only', () => {
    const {data} = generator.generate({profile: 'weighted'});
    const [first, second, third] = data.outcomes;
    expect(evaluateEventWeightFormula('=B2', data)).toBe(first!.weight);
    expect(evaluateEventWeightFormula('=B2+B4', data)).toBe(first!.weight + third!.weight);
    expect(evaluateEventWeightFormula(' = sum ( B2 : B4 ) ', data)).toBe(first!.weight + second!.weight + third!.weight);
    expect(evaluateEventWeightFormula('=SUM(B2,B4)', data)).toBe(first!.weight + third!.weight);
    for (const invalid of ['', '=SUM()', '=B0', '=SUM(A2)', '=SUM(B2:B200)', '=C2', '=B2:B4', '=42']) {
        expect(evaluateEventWeightFormula(invalid, data)).toBeUndefined();
    }
});
