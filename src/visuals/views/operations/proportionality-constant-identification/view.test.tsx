import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {DirectProportionRelationsGenerator} from '../../../../generators/algebra/direct-proportion-relations/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {DirectProportionCovariationProblem} from '../../../../types/problems.ts';
import {exactNumericNotation, exactNumericValue} from '../numerical-power-expression-format.tsx';
import type {ProportionalityConstantIdentificationViewConfig} from './spec.ts';
import {ProportionalityConstantIdentificationCore} from './view.tsx';

const viewId = 'proportionality-constant-identification';
setSeed(8);
const {data} = new DirectProportionRelationsGenerator().generate({relations: 'direct-proportion'});
const unitRow = data.table.find(row => row.rowId === data.directProportion.unitRowId)!.value;
const comparison = data.table.find(row => row.rowId === data.directProportion.comparisonRowId)!.value;

function renderRate(representation: ProportionalityConstantIdentificationViewConfig['representation'],
    isSolutionView: boolean, problemData: DirectProportionCovariationProblem = data) {
    const payload: ViewRenderPayload<typeof viewId> = {
        problem: {type: 'arithmetic', data: problemData, labels: []},
        viewId,
        targetLabels: [],
        isSolutionView,
        seed: 1
    };
    return renderToStaticMarkup(<ProportionalityConstantIdentificationCore config={{representation}} payload={payload} />);
}

describe('constant of proportionality', () => {
    const sourceMarkers = [
        ['table', 'proportionality-rate-table'],
        ['graph', 'covariation-graph'],
        ['equation', 'covariation-equation'],
        ['strip', 'proportionality-rate-strip'],
        ['words', 'proportionality-rate-verbal']
    ] as const;

    it.each(sourceMarkers)('uses only the %s source in the question', (representation, marker) => {
        const question = renderRate(representation, false);
        for (const [, candidate] of sourceMarkers) {
            expect(question.includes(`data-role="${candidate}"`)).toBe(candidate === marker);
        }
        expect(question).not.toContain('data-role="proportionality-constant"');
        const solution = renderRate(representation, true);
        expect(solution).toContain('data-role="proportionality-constant"');
        expect(solution).toContain(`= ${exactNumericValue(data.equation.slope)} ${data.context.rateUnit.name}`);
    });

    it('uses the unit row or point for the table or graph solution', () => {
        expect(renderRate('table', true)).toContain('In the row where');
        expect(renderRate('graph', true)).toContain(`coordinates are (1, ${exactNumericNotation(unitRow.outputNotation)})`);
    });

    it('partitions output into one equal share per input unit', () => {
        const question = renderRate('strip', false);
        expect(question.match(/>1<\/div>/g)).toHaveLength(comparison.input.numerator);
        expect(question).toContain(`${exactNumericNotation(comparison.outputNotation)} ${data.output.unit.name} total`);
        expect(renderRate('strip', true)).toContain(
            `${exactNumericNotation(comparison.outputNotation)} ÷ ${exactNumericNotation(comparison.inputNotation)}`
        );
    });

    it('rejects a relation without the required direct-proportion witnesses', () => {
        const invalid = {...data, directProportion: undefined} as unknown as DirectProportionCovariationProblem;
        expect(() => renderRate('table', false, invalid)).toThrow('directProportion');
    });
});
