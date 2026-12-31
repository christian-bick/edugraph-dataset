import {expect, it} from 'vitest';
import type {ContextualMeasurementSourceProblem} from '../contextual-measurement-source-problems.ts';
import {isContextualMeasurementSourceProblem} from './contextual-measurement-source.ts';

const data: ContextualMeasurementSourceProblem = {
    kind: 'contextual-measurement-source', measure: 'length', unit: 'm',
    objects: [{lengthHundredths: 160, widthHundredths: 50}, {lengthHundredths: 120, widthHundredths: 45}],
    method: {maximumHundredths: 150, incrementHundredths: 10, requiredMaximumHundredths: 160,
        requiredIncrementHundredths: 5, rangeFits: false, resolutionFits: false, setup: 'offset-end-reading'},
    outcome: {totalHundredths: 280, limitHundredths: 280, withinLimit: true, proposedWithinLimit: false}
};

it('verifies the recorded dimensions, comparison witnesses and inclusive limit', () => {
    expect(isContextualMeasurementSourceProblem(data)).toBe(true);
    const invalid = [
        {unit: 'kg'}, {objects: [data.objects[0]]},
        {method: {...data.method, setup: 'fully-supported'}}, {method: {...data.method, requiredMaximumHundredths: 120}},
        {method: {...data.method, rangeFits: true}}, {method: {...data.method, resolutionFits: true}},
        {outcome: {...data.outcome, totalHundredths: 281}}, {outcome: {...data.outcome, withinLimit: false}},
        {outcome: {...data.outcome, proposedWithinLimit: 'no'}}
    ];
    for (const change of invalid) expect(isContextualMeasurementSourceProblem({...data, ...change})).toBe(false);
});
