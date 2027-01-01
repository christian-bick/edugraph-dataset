import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {MeasurementUnitChoiceProblem} from '../../../../types/problems.ts';
import {MeasureUnitChoiceCore} from './view.tsx';

const render = (data: MeasurementUnitChoiceProblem, isSolutionView: boolean) => renderToStaticMarkup(<MeasureUnitChoiceCore payload={{
    problem: {type: 'measurement', data, labels: []}, viewId: 'measure-unit-choice', isSolutionView, seed: 1, targetLabels: []
}} />);

it.each(['calibrated', 'matching-pieces'] as const)('uses the available %s as the criterion for a kit measurement', available => {
    const data = {kind: 'repeatable-unit-choice', piece: 'cubes', available, sideCentimeters: 3,
        extent: {columns: 2, rows: 2, layers: 2}} as const;
    const q = render(data, false), s = render(data, true);
    expect(q).toContain('8 cubes from the kit');
    expect(q).toContain('216 cm³');
    expect(q).toContain('Assembled solid with unit-cube seams');
    expect(q).not.toContain('unit-choice-worked');
    expect(s).toContain(available === 'calibrated' ? 'Send 216 cm³' : 'Send 8 cubes from the kit');
});

it.each([[250, 'centimeters', 'between 2 and 3'], [300, 'meters', '3 meters']] as const)(
    'selects the exact whole-unit format for %i centimeters', (smallerCount, unit, reason) => {
        const data = {kind: 'scaled-unit-choice', scale: 'length', smallerCount} as const;
        expect(render(data, false)).toContain('1 meter = 100 centimeters');
        expect(render(data, false)).not.toContain('unit-choice-worked');
        const s = render(data, true);
        expect(s).toContain(`Use ${unit}`);
        expect(s).toContain(reason);
    }
);

it.each(['degrees', 'fraction-of-turn'] as const)('selects the requested turn notation %s', display => {
    const data = {kind: 'turn-unit-choice', degrees: 150, display} as const;
    const q = render(data, false), s = render(data, true);
    expect(q).toContain('150°');
    expect(q).toContain('5/12 of a full turn');
    expect(q).toContain('An angle of 150 degrees');
    expect(q).not.toContain('unit-choice-worked');
    const constraint = q.match(/data-role="turn-recording-constraint">([^<]+)<\/p>/)?.[1];
    expect(constraint).toBe(display === 'degrees' ? 'The controller accepts only a whole number.'
        : 'The setup guide accepts a value below 1 for a movement shorter than a full rotation.');
    expect(constraint).not.toMatch(/degree|fraction/i);
    expect(s).toContain(display === 'degrees' ? 'Record 150°' : 'Record 5/12 of a turn');
    expect(s).toContain(display === 'degrees' ? 'The value 150 is whole, and 5/12 is a proper fraction.'
        : 'The value 5/12 meets that constraint. The degree count 150 exceeds the limit.');
    expect(s).toContain('150/360 = 5/12');
});

it('renders cubic centimeter counts above one million while preserving a whole-cubic-meter choice', () => {
    const data = {kind: 'scaled-unit-choice', scale: 'volume', smallerCount: 3_000_000} as const;
    expect(render(data, false)).toContain('3,000,000 cubic centimeters');
    expect(render(data, true)).toContain('3 cubic meters and 3,000,000 cubic centimeters are both exact');
    const inexact = {...data, smallerCount: 3_250_000};
    expect(render(inexact, true)).toContain('Use cubic centimeters');
});
