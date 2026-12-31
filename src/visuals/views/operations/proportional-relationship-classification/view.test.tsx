import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {AffineProportionalityCandidatesGenerator} from '../../../../generators/algebra/affine-proportionality-candidates/generator.ts';
import {ProportionalityCandidatesGenerator} from '../../../../generators/algebra/proportionality-candidates/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {ProportionalityClassificationProblem} from '../../../../types/problems.ts';
import type {ProportionalRelationshipClassificationViewConfig} from './spec.ts';
import {ProportionalRelationshipClassificationCore} from './view.tsx';

function renderClassification(data: ProportionalityClassificationProblem,
    representation: ProportionalRelationshipClassificationViewConfig['representation'], isSolutionView: boolean) {
    const payload: ViewRenderPayload<'proportional-relationship-classification'> = {
        problem: {type: 'arithmetic', data, labels: []},
        viewId: 'proportional-relationship-classification',
        targetLabels: [],
        isSolutionView,
        seed: 1
    };
    return renderToStaticMarkup(<ProportionalRelationshipClassificationCore config={{representation}} payload={payload} />);
}

function candidate(exponent: 1 | 2) {
    const generator = new ProportionalityCandidatesGenerator();
    for (let seed = 0; seed < 30; seed++) {
        setSeed(seed);
        const {data} = generator.generate({range: 5});
        if (data.exponent === exponent) return data;
    }
    throw new Error(`No degree-${exponent} candidate was generated.`);
}

describe('proportional relationship classification', () => {
    it('shows only a table in the table question and leaves its classification open', () => {
        const data = candidate(2);
        const question = renderClassification(data, 'table', false);
        expect(question).toContain('Is the relationship proportional?');
        expect(question).toContain('data-role="proportionality-table"');
        expect(question).not.toContain('data-role="proportionality-path"');
        expect(question).not.toContain('data-role="proportionality-decision"');
    });

    it('shows a curved graph through the origin and uses its shape and exact ratios to reject proportionality', () => {
        const data = candidate(2);
        const question = renderClassification(data, 'graph', false);
        const solution = renderClassification(data, 'graph', true);
        expect(question).toMatch(/<path d="M [^"]+ Q [^"]+"[^>]+data-role="proportionality-path"/);
        expect(question).not.toContain('data-role="proportionality-table"');
        expect(question).not.toContain('data-role="proportionality-decision"');
        expect(solution).toContain('Nonproportional');
        expect(solution).toContain('The curve bends as it rises from the origin');
        expect(solution.match(/data-role="proportionality-ratio-check"/g)).toHaveLength(2);
    });

    it('can show a positive verdict using the same displayed candidate format', () => {
        const data = candidate(1);
        const question = renderClassification(data, 'graph', false);
        const solution = renderClassification(data, 'graph', true);
        expect(question).toMatch(/<path d="M [^"]+ L [^"]+"[^>]+data-role="proportionality-path"/);
        expect(question).not.toContain('data-role="proportionality-decision"');
        expect(solution).toContain('straight line through the origin');
        expect(solution).toContain('constant output-to-input ratio');
    });

    it('justifies affine cases using a straight line and its vertical intercept', () => {
        const generator = new AffineProportionalityCandidatesGenerator();
        const cases = Array.from({length: 10}, (_, seed) => {
            setSeed(seed);
            return generator.generate({}).data;
        });
        const proportional = cases.find(data => data.proportionClassification?.kind === 'constant-ratio')!;
        const nonproportional = cases.find(data => data.proportionClassification?.kind === 'different-ratios')!;
        const positive = renderClassification(proportional, 'graph', true);
        const negative = renderClassification(nonproportional, 'graph', true);
        expect(positive).toContain('data-role="covariation-continuous-segment"');
        expect(positive).toContain('straight line through the origin');
        expect(positive).toContain('data-role="covariation-equation"');
        expect(negative).toContain('Nonproportional');
        expect(negative).toContain('The line meets the vertical axis at');
    });

    it('rejects repeated ratio witnesses from the same input row', () => {
        setSeed(12);
        const {data} = new ProportionalityCandidatesGenerator().generate({range: 5});
        const [check] = data.proportionClassification.ratioChecks;
        expect(() => renderClassification({...data, proportionClassification: {
            kind: 'different-ratios', ratioChecks: [check, check]
        }}, 'table', false)).toThrow('exact checks of two nonzero inputs');
    });
});
