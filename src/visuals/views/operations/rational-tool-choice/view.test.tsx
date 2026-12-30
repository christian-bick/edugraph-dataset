import {Scope} from 'edugraph-ts';
import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {buildCalculatorTool, buildTool, calculatorFrames} from '../../../../generators/arithmetic/rational-calculation-domain.ts';
import {normalizeSchemaChoices} from '../../../../lib/schema-choices.ts';
import {implementationTodos, spec as activeTargets} from '../../../../spec/ccss/grade-07.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {RationalToolChoiceViewSchema as schema, type RationalToolChoiceViewConfig} from './spec.ts';
import {RationalToolChoiceCore} from './view.tsx';

const lineData = buildTool([20, -4, 8, -5]);
const calculatorData = buildCalculatorTool(calculatorFrames[0]);

function render(tool: RationalToolChoiceViewConfig['tool'], isSolutionView: boolean) {
    const payload: ViewRenderPayload<'rational-tool-choice'> = {
        viewId: 'rational-tool-choice', seed: 1, isSolutionView, targetLabels: [],
        problem: {type: 'arithmetic', data: tool === 'calculator' ? calculatorData : lineData, labels: []}
    };
    return renderToStaticMarkup(<RationalToolChoiceCore config={{tool}} payload={payload} />);
}

it('resolves each approved tool target to its single view-owned instrument', () => {
    const targets = [...activeTargets, ...implementationTodos].filter(({id}) => id.startsWith('7.EE.B.3-select-tool~'));
    expect(targets).toHaveLength(2);
    for (const {labels} of targets) {
        const instrument = labels.includes(Scope.Numberline) ? Scope.Numberline : Scope.NumericalCalculator;
        const [domain] = normalizeSchemaChoices(schema, labels, 'view');
        const claims = instrument === Scope.Numberline ? [instrument, Scope.SingleFrameOfReference] : [instrument];
        expect(domain.alternatives.map(alternative => alternative.labels)).toEqual([claims]);
        expect(schema.tool[1](claims)).toBe(instrument === Scope.Numberline ? 'numberline' : 'calculator');
    }
});

it('gives different calculations with the same two available tools and no completed work', () => {
    const line = render('numberline', false);
    const calculator = render('calculator', false);
    for (const question of [line, calculator]) {
        expect(question).toContain('platform at 0 m');
        expect(question).toContain('Choose a number line or a calculator.');
        expect(question).toContain('data-role="available-number-line"');
        expect(question).toContain('data-role="height-calculator"');
        expect(question).toContain('data-role="calculator-start-display">0</div>');
        expect(question).not.toContain('data-role="height-final-answer"');
        expect(question).not.toContain('data-role="height-jump"');
        expect(question).not.toContain('data-role="calculator-steps"');
    }
    expect(line).toContain('It moves +0.40 m, then −0.25 m.');
    expect(calculator).toContain('It moves +1.127 m, then −2.849 m, then +1.207 m.');
});

it('shows two directed jumps or three successive calculator entries, with exact interpreted heights', () => {
    const line = render('numberline', true);
    const calculator = render('calculator', true);
    expect(line.match(/data-role="height-jump"/g)).toHaveLength(2);
    expect(line).toContain('>+0.40 m</text>');
    expect(line).toContain('>−0.25 m</text>');
    expect(line).toContain('fit on a line with steps of 0.05');
    expect(calculator.match(/data-role="calculator-result-display"/g)).toHaveLength(3);
    expect(calculator).toContain('1.127 + (−2.849) = −1.722');
    expect(calculator).toContain('−1.722 + (+1.207) = −0.515');
    expect(calculator).toContain('three signed moves measured to thousandths');
    expect(calculator).toMatch(/<kbd[^>]+>±<\/kbd>/);
    expect(line).toContain('Final height: −0.05 m. The lift is 0.05 m below the platform.');
    expect(calculator).toContain('Final height: −0.515 m. The lift is 0.515 m below the platform.');
});

it('rejects a corrupt tool configuration', () => {
    expect(() => render('ruler' as never, false)).toThrow(ViewValidationError);
});
