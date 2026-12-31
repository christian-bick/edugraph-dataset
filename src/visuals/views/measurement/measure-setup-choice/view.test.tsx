import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {MeasurementSetupProblem} from '../../../../types/problems.ts';
import {MeasureSetupChoiceCore} from './view.tsx';

const ruler = {
    kind: 'measurement-setup', instrument: 'ruler', lengthCentimetres: 7, scaleLengthCentimetres: 15,
    valid: {startCentimetres: 0}, alternate: {startCentimetres: 3}
} as const satisfies MeasurementSetupProblem;

const tape = {
    kind: 'measurement-setup', instrument: 'tape', lengthCentimetres: 42, scaleLengthCentimetres: 100,
    valid: {slackCentimetres: 0}, alternate: {slackCentimetres: 6}
} as const satisfies MeasurementSetupProblem;

const clock = {
    kind: 'measurement-setup', instrument: 'digital-clock', eventMinutes: [446, 461],
    valid: [446, 461], alternate: [442, 461]
} as const satisfies MeasurementSetupProblem;

const scale = {
    kind: 'measurement-setup', instrument: 'digital-scale', containerGrams: 80, contentsGrams: 180,
    valid: {emptyGrams: 0, loadedGrams: 180}, alternate: {emptyGrams: 80, loadedGrams: 260}
} as const satisfies MeasurementSetupProblem;

const jug = {
    kind: 'measurement-setup', instrument: 'measuring-jug', capacityLitres: 8, fillLitres: 5,
    valid: {sightlineMarkLitres: 5}, alternate: {sightlineMarkLitres: 4}
} as const satisfies MeasurementSetupProblem;

const render = (data: MeasurementSetupProblem, isSolutionView: boolean, seed = 2): string => renderToStaticMarkup(
    <MeasureSetupChoiceCore config={{}} payload={{
        problem: {type: 'measurement', data, labels: []}, viewId: 'measure-setup-choice',
        targetLabels: [], seed, isSolutionView
    }} />
);

function option(html: string, label: 'A' | 'B'): string {
    return html.match(new RegExp(`<section data-option="${label}"[^>]*>(.*?)</section>`))?.[1] ?? '';
}

describe('choose a valid measurement setup', () => {
    it.each([
        [ruler, 'read the strip’s length', 'The strip starts at 0 cm'],
        [tape, 'read the board’s length directly', 'The tape starts at the end of the board and runs straight along it'],
        [clock, 'gives the start and finish of the event', 'Starting early includes time before the event.'],
        [scale, 'displays the mass of the items alone', 'Set the scale to 0 g with the empty container on it.'],
        [jug, 'read the amount of liquid at eye level', 'Hold your eye level with the liquid surface.']
    ] as const)('shows both %j candidates, validating the answer only in Solution Mode', (data, prompt, explanation) => {
        const question = render(data, false);
        const solution = render(data, true);
        expect(question).toContain(prompt);
        expect(question).toContain('data-option="A"');
        expect(question).toContain('data-option="B"');
        expect(question).not.toContain('data-selected');
        expect(question).not.toContain('Correct setup');
        expect(question).not.toContain('data-role="setup-reason"');
        expect(solution).toContain('data-option="A" data-selected="true"');
        expect(solution).not.toContain('data-option="B" data-selected');
        expect(solution).toContain(explanation);
        expect(render(data, true, 3)).toContain('data-option="B" data-selected="true"');
    });

    it('shows the ruler’s limits and both object alignments', () => {
        const html = render(ruler, false);
        for (const label of ['A', 'B'] as const) {
            expect(option(html, label)).toContain('>0</span>');
            expect(option(html, label)).toContain('>15</span>');
            expect(option(html, label)).toContain('>cm</span>');
        }
        expect(option(html, 'A')).toMatch(/style="left:0%;width:[^"]*" data-role="measured-object"/);
        expect(option(html, 'B')).toMatch(/style="left:20%;width:[^"]*" data-role="measured-object"/);
    });

    it('preserves the tape scale when drawing the curved segment in the alternate setup', () => {
        const html = render(tape, false);
        expect(option(html, 'A')).not.toContain('data-role="curved-tape"');
        expect(option(html, 'B')).toContain('data-role="curved-tape"');
        for (const label of ['A', 'B'] as const) {
            expect(option(html, label)).toContain('>0</span>');
            expect(option(html, label)).toContain('>100</span>');
        }
    });

    it('preserves the actual event and explains a late finish without exposing minute-of-day counts', () => {
        const data = {...clock, alternate: [446, 465]} as const;
        const html = render(data, true);
        expect(html).toContain('Actual event');
        expect(option(html, 'A')).toContain('7:41');
        expect(option(html, 'B')).toContain('7:45');
        expect(html).toContain('Finishing late includes time after the event.');
        expect(html).not.toContain('>465<');
    });

    it('displays the empty and loaded scale readings for each setup', () => {
        const html = render(scale, false);
        expect(option(html, 'A')).toContain('0 g');
        expect(option(html, 'A')).toContain('180 g');
        expect(option(html, 'B')).toContain('80 g');
        expect(option(html, 'B')).toContain('260 g');
    });

    it.each([[4, '50%'], [6, '25%']] as const)('shows an eye above or below the surface (mark %d)', (mark, offset) => {
        const data = {...jug, alternate: {sightlineMarkLitres: mark}};
        const html = render(data, false);
        const valid = option(html, 'A');
        const alternate = option(html, 'B');
        for (const rendered of [valid, alternate]) {
            expect(rendered).toContain('>0</span>');
            expect(rendered).toContain('>8</span>');
            expect(rendered).toContain('style="height:62.5%" data-role="liquid-surface"');
        }
        expect(valid).toContain('style="top:37.5%" data-role="sightline"');
        expect(alternate).toContain(`style="top:${offset}" data-role="sightline"`);
    });

    it('rejects a scale workup that fails to tare the valid setup', () => {
        expect(() => render({...scale, valid: {...scale.valid, emptyGrams: 80}}, false)).toThrow('one valid measurement setup');
    });
});
