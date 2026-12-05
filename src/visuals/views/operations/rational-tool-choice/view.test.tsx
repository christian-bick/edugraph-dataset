import {Scope} from 'edugraph-ts';
import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {buildTool} from '../../../../generators/arithmetic/rational-problem-calculations/domain.ts';
import {normalizeSchemaChoices} from '../../../../lib/schema-choices.ts';
import {implementationTodos, spec as activeTargets} from '../../../../spec/ccss/grade-07.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {RationalToolChoiceViewSchema as schema, type RationalToolChoiceViewConfig} from './spec.ts';
import {RationalToolChoiceCore} from './view.tsx';

const data = buildTool([20, -4, 8, -5]);

function render(tool: RationalToolChoiceViewConfig['tool'], isSolutionView: boolean) {
    const payload: ViewRenderPayload<'rational-tool-choice'> = {
        viewId: 'rational-tool-choice', seed: 1, isSolutionView, targetLabels: [],
        problem: {type: 'arithmetic', data, labels: []}
    };
    return renderToStaticMarkup(<RationalToolChoiceCore config={{tool}} payload={payload} />);
}

it('resolves each approved tool target to its single view-owned instrument', () => {
    const targets = [...activeTargets, ...implementationTodos].filter(({id}) => id.startsWith('7.EE.B.3-select-tool~'));
    expect(targets).toHaveLength(2);
    for (const {labels} of targets) {
        const instrument = labels.includes(Scope.Numberline) ? Scope.Numberline : Scope.NumericalCalculator;
        expect(schema.tool[1](labels)).toBe(instrument === Scope.Numberline ? 'numberline' : 'calculator');
        expect(normalizeSchemaChoices(schema, labels, 'view')[0].alternatives.map(alternative => alternative.labels)).toEqual([[instrument]]);
    }
});

it('gives both questions the same two signed moves and different unfinished tool setups', () => {
    const line = render('numberline', false);
    const calculator = render('calculator', false);
    for (const question of [line, calculator]) {
        expect(question).toContain('platform at 0 m');
        expect(question).toContain('It moves +0.40 m, then −0.25 m.');
        expect(question).toContain('Choose a number line or a calculator.');
        expect(question).not.toContain('data-role="height-final-answer"');
        expect(question).not.toContain('data-role="height-jump"');
        expect(question).not.toContain('data-role="calculator-steps"');
    }
    expect(line).toContain('data-role="height-number-line"');
    expect(line).toContain('data-role="height-start"');
    expect(calculator).toContain('data-role="calculator-start-display">−0.2</div>');
    expect(line).not.toBe(calculator);
});

it('shows two directed jumps or two exact successive calculator entries, with the same interpreted result', () => {
    const line = render('numberline', true);
    const calculator = render('calculator', true);
    expect(line.match(/data-role="height-jump"/g)).toHaveLength(2);
    expect(line).toContain('>+0.40 m</text>');
    expect(line).toContain('>−0.25 m</text>');
    expect(calculator.match(/data-role="calculator-result-display"/g)).toHaveLength(2);
    expect(calculator).toContain('−0.2 + (+0.40) = 0.2');
    expect(calculator).toContain('0.2 + (−0.25) = −0.05');
    expect(calculator).toMatch(/<kbd[^>]+>±<\/kbd>/);
    for (const solution of [line, calculator]) {
        expect(solution).toContain('Final height: −0.05 m. The lift is 0.05 m below the platform.');
    }
});

it('rejects a corrupt tool configuration', () => {
    expect(() => render('ruler' as never, false)).toThrow(ViewValidationError);
});
