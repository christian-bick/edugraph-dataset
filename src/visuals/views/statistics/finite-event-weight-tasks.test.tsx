import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {FiniteEventWeightsGenerator} from '../../../generators/statistics/finite-event-weights/generator.ts';
import {eventWeightFormula} from './event-weight-formula.ts';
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
    expect(sheet(false)).not.toContain('<input');
    expect(sheet(false)).not.toContain(formula);
    expect(sheet(true)).toContain(formula);
    expect(sheet(true).match(/selected-probability-cell/g)).toHaveLength(data.event.outcomeNumbers.length);
    expect(sheet(true)).toContain(String(data.event.totalWeight / data.totalWeight));
    expect(written(false)).not.toContain('event-weight-work');
    expect(written(true)).toContain('event-weight-work');
});

it('references exactly the probability cells for outcomes in the event', () => {
    const {data} = generator.generate({profile: 'weighted'});
    const references = data.outcomes.flatMap((outcome, index) => data.event.outcomeNumbers.includes(outcome.number)
        ? [`B${index + 2}`] : []);
    expect(eventWeightFormula(data)).toBe(`=SUM(${references.join(',')})`);
});
