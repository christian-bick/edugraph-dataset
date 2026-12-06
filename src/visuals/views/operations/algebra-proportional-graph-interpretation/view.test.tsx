import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {DirectProportionRelationsGenerator} from '../../../../generators/algebra/direct-proportion-relations/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {DirectProportionCovariationProblem} from '../../../../types/problems.ts';
import {exactNumericNotation, exactNumericValue} from '../numerical-power-expression-format.tsx';
import {AlgebraProportionalGraphInterpretationCore} from './view.tsx';

const viewId = 'algebra-proportional-graph-interpretation';

function render(data: DirectProportionCovariationProblem, isSolutionView: boolean): string {
    const payload: ViewRenderPayload<typeof viewId> = {
        viewId, isSolutionView, seed: 1, targetLabels: [], problem: {type: 'arithmetic', data, labels: []}
    };
    return renderToStaticMarkup(<AlgebraProportionalGraphInterpretationCore payload={payload} />);
}

it('projects three ordered pairs in each supported context and withholds their contextual meanings in the question', () => {
    const generator = new DirectProportionRelationsGenerator();
    const contexts = new Set<string>();
    for (let seed = 0; seed < 36; seed++) {
        setSeed(seed);
        const {data} = generator.generate({relations: 'direct-proportion'});
        if (contexts.has(data.context.kind)) continue;
        contexts.add(data.context.kind);
        const question = render(data, false);
        const solution = render(data, true);
        expect(question).toContain('data-role="covariation-graph"');
        expect(question).toContain('data-role="proportional-graph-situation"');
        expect(question).toContain('read its coordinates in order and write a sentence');
        expect(question).not.toContain('proportional-graph-explanations');
        expect(question).not.toContain(data.context.rateUnit.name);
        expect(question).not.toContain('data-role="covariation-table"');
        expect(question).not.toContain('data-role="covariation-equation"');
        const proof = data.directProportion;
        for (const [index, rowId] of [proof.originRowId, proof.unitRowId, proof.comparisonRowId].entries()) {
            const row = data.table.find(candidate => candidate.rowId === rowId)!;
            expect(question).toContain(`>P${index + 1}</text>`);
            expect(solution).toContain(`P${index + 1} (${exactNumericNotation(row.value.inputNotation)}, ${exactNumericNotation(row.value.outputNotation)})`);
        }
        expect(solution.match(/data-role="proportional-graph-point-meaning"/g)).toHaveLength(3);
        expect(solution).toContain('The first coordinate is the input. The second coordinate is the corresponding output.');
        expect(solution).toContain(`the rate is <strong>${exactNumericValue(data.equation.slope)} ${data.context.rateUnit.name}</strong>`);
    }
    expect(contexts).toEqual(new Set(['constant-speed', 'rental-charge', 'item-purchase', 'constant-production']));
});

it('rejects a missing or misidentified direct-proportion witness before rendering', () => {
    const generator = new DirectProportionRelationsGenerator();
    setSeed(12);
    const {data} = generator.generate({relations: 'direct-proportion'});
    const invalid = {...data, directProportion: undefined} as unknown as DirectProportionCovariationProblem;
    expect(() => render(invalid, false)).toThrow('directProportion');
    const proof = data.directProportion;
    expect(() => render({...data, directProportion: {...proof, unitRowId: proof.comparisonRowId}}, true)).toThrow('checked origin');
});
