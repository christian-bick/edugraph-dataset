import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {RationalOperationContextProblem} from '../../../../types/problems.ts';
import {RationalOperationContextInterpretationCore} from './view.tsx';

const viewId = 'rational-operation-context-interpretation';
const q = (numerator: number, denominator = 1) => ({numerator, denominator});
const temperature = {kind: 'temperature', unit: 'degrees-celsius', reference: 'celsius-zero'} as const;
const elevation = {kind: 'elevation', unit: 'meters', reference: 'sea-level'} as const;
const rateProblem = {
    kind: 'rational-operation-context',
    operation: 'multiplication',
    context: temperature,
    rate: q(-3, 4),
    elapsedHours: q(5, 2),
    change: q(-15, 8)
} as const satisfies RationalOperationContextProblem;

function renderContext(data: RationalOperationContextProblem, isSolutionView: boolean) {
    const payload: ViewRenderPayload<typeof viewId> = {
        viewId,
        problem: {type: 'arithmetic', data, labels: []},
        seed: 1,
        targetLabels: [],
        isSolutionView
    };
    return renderToStaticMarkup(<RationalOperationContextInterpretationCore payload={payload} />);
}

describe('rational operation context interpretation', () => {
    it('shows the signed addition result and leaves the context open in the question', () => {
        const data = {
            kind: 'rational-operation-context', operation: 'addition', context: elevation,
            start: q(-5, 2), change: q(3, 4), end: q(-7, 4)
        } as const satisfies RationalOperationContextProblem;
        const question = renderContext(data, false);
        const solution = renderContext(data, true);
        expect(question).toContain('(−2.5 m) + (0.75 m) = −1.75 m');
        expect(question).toContain('sign and unit of the result');
        expect(question).not.toContain('hiker');
        expect(solution).toContain('starts 2.5 meters below sea level');
        expect(solution).toContain('climbs 0.75 meters');
        expect(solution).toContain('final elevation, 1.75 meters below sea level');
    });

    it('interprets a signed product as a total change', () => {
        const question = renderContext(rateProblem, false);
        const solution = renderContext(rateProblem, true);
        expect(question).toContain('(−0.75 °C/h) × 2.5 h = −1.875 °C');
        expect(solution).toContain('falls at a steady rate of 0.75 °C per hour for 2.5 hours');
        expect(solution).toContain('total drop of 1.875 °C');
    });

    it('interprets a signed quotient as a change per hour', () => {
        const data = {...rateProblem, operation: 'division'} as const;
        const question = renderContext(data, false);
        const solution = renderContext(data, true);
        expect(question).toContain('(−1.875 °C) ÷ 2.5 h = −0.75 °C/h');
        expect(solution).toContain('falls by 1.875 °C over 2.5 hours');
        expect(solution).toContain('falls by 0.75 °C per hour on average');
    });

    it('keeps an exact fraction when the result has no terminating decimal', () => {
        const question = renderContext({...rateProblem, operation: 'division', rate: q(-1, 3), elapsedHours: q(3), change: q(-1)}, false);
        expect(question).toContain('(−1 °C) ÷ 3 h = −1/3 °C/h');
    });
});
