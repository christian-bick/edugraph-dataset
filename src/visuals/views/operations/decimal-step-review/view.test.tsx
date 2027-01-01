import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {DecimalAlgorithmTracesGenerator} from '../../../../generators/arithmetic/decimal-algorithm-traces/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isDecimalAlgorithmTraceProblem} from './validation.ts';
import {DecimalStepReviewCore} from './view.tsx';

it.each(['addition', 'subtraction', 'multiplication', 'division'] as const)('keeps the proposed %s work in both modes', operation => {
    const generator = new DecimalAlgorithmTracesGenerator();
    const verdicts = new Set<string>();
    for (let seed = 0; seed < 25; seed++) {
        setSeed(seed);
        const {data} = generator.generate({operation});
        expect(isDecimalAlgorithmTraceProblem(data)).toBe(true);
        const payload: ViewRenderPayload<'decimal-step-review'> = {
            seed, viewId: 'decimal-step-review', isSolutionView: false, targetLabels: [],
            problem: {type: 'arithmetic', data, labels: []}
        };
        const question = renderToStaticMarkup(<DecimalStepReviewCore config={{}} payload={payload} />);
        const solution = renderToStaticMarkup(<DecimalStepReviewCore config={{}} payload={{...payload, isSolutionView: true}} />);
        const evidence = data.operation === 'division' ? 'Proposed long-division steps'
            : data.operation === 'multiplication' ? 'Written partial products' : 'Written decimal columns';
        expect(question).toContain(evidence);
        expect(solution).toContain(evidence);
        expect(question).not.toContain('Worked answer');
        expect(solution).toContain('Worked answer');
        verdicts.add(solution.includes('All steps are valid.') ? 'valid' : 'repair');
    }
    expect(verdicts).toEqual(new Set(['valid', 'repair']));
});
