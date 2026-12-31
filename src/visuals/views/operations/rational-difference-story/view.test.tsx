import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {binaryFrames, buildBinary, metricContexts} from '../../../../generators/arithmetic/rational-calculation-domain.ts';
import type {RationalBinaryCalculationProblem} from '../../../../types/problems.ts';
import {RationalDifferenceStoryCore} from './view.tsx';

function render(data: RationalBinaryCalculationProblem, isSolutionView: boolean): string {
    return renderToStaticMarkup(<RationalDifferenceStoryCore payload={{
        problem: {type: 'arithmetic', data, labels: []},
        viewId: 'rational-difference-story',
        targetLabels: [],
        seed: 1,
        isSolutionView
    }} />);
}

describe('RationalDifferenceStoryCore', () => {
    it('gives the exact negative difference and asks for its meaning and reversal', () => {
        const data = buildBinary('subtraction', binaryFrames.subtraction[0], 'temperature');
        const html = render(data, false);
        expect(html).toContain('inside a cooler');
        expect(html).toContain('data-role="initial-reading">3/4 °C');
        expect(html).toContain('data-role="final-reading">−1.50 °C');
        expect(html).toContain('data-role="given-difference"');
        expect(html).toContain('−2.25 °C');
        expect(html).toContain('Which reading does each operand represent?');
        expect(html).toContain('Explain how swapping the readings changes the sign, and state the unit.');
        expect(html).not.toContain('data-role="reversed-difference"');
        expect(html).not.toContain('the temperature fell');
    });

    it('assigns both operands and reverses the order in a positive comparison with the same unit', () => {
        const data = buildBinary('subtraction', binaryFrames.subtraction[1], 'elevation');
        const html = render(data, true);
        expect(html).toContain('relative to sea level');
        expect(html).toContain('−3.25 m');
        expect(html).toContain('The first operand, −5/4 m, is the final reading.');
        expect(html).toContain('The second operand, 2 m,');
        expect(html).toContain('the elevation fell by 3.25 m.');
        const reversal = html.match(/data-role="reversed-difference">(.*?)<\/p>/)?.[1];
        expect(reversal).toMatch(/data-node-id="second".*data-node-id="first"/);
        expect(reversal).toContain('+3.25 m');
    });

    it('projects all six authored reading pairs with exact values in both modes', () => {
        const magnitudes = ['2.25', '3.25', '2.25'];
        for (const context of metricContexts) {
            const unit = context === 'temperature' ? '°C' : 'm';
            for (const [index, frame] of binaryFrames.subtraction.entries()) {
                const data = buildBinary('subtraction', frame, context);
                const magnitude = magnitudes[index];
                expect(render(data, false)).toContain(`−${magnitude} ${unit}`);
                expect(render(data, true)).toContain(`+${magnitude} ${unit}`);
            }
        }
    });

    it('rejects a different operation and a subtraction without a negative result', () => {
        const other = buildBinary('addition', binaryFrames.addition[0], 'temperature');
        const [final, initial] = binaryFrames.subtraction[0];
        const reversed = buildBinary('subtraction', [initial, final], 'temperature');
        expect(() => render(other, false)).toThrow('exact negative difference');
        expect(() => render(reversed, true)).toThrow('exact negative difference');
    });
});
