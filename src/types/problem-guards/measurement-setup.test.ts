import {expect, it} from 'vitest';
import type {MeasurementSetupProblem} from '../problems.ts';
import {isMeasurementSetupProblem} from './measurement-setup.ts';

const ruler = {kind: 'measurement-setup', instrument: 'ruler', lengthCentimetres: 8, scaleLengthCentimetres: 15,
    valid: {startCentimetres: 0}, alternate: {startCentimetres: 2}} as const;
const tape = {kind: 'measurement-setup', instrument: 'tape', lengthCentimetres: 68, scaleLengthCentimetres: 100,
    valid: {slackCentimetres: 0}, alternate: {slackCentimetres: 9}} as const;
const clock = {kind: 'measurement-setup', instrument: 'digital-clock', eventMinutes: [480, 487],
    valid: [480, 487], alternate: [479, 487]} as const;
const scale = {kind: 'measurement-setup', instrument: 'digital-scale', containerGrams: 70, contentsGrams: 240,
    valid: {emptyGrams: 0, loadedGrams: 240}, alternate: {emptyGrams: 70, loadedGrams: 310}} as const;
const jug = {kind: 'measurement-setup', instrument: 'measuring-jug', capacityLitres: 5, fillLitres: 3,
    valid: {sightlineMarkLitres: 3}, alternate: {sightlineMarkLitres: 4}} as const;
const examples = [ruler, tape, clock, scale, jug] satisfies readonly MeasurementSetupProblem[];

it.each(examples)('accepts a measured setup and genuine alternative for $instrument', example => {
    expect(isMeasurementSetupProblem(example)).toBe(true);
    expect(isMeasurementSetupProblem({...example, valid: example.alternate, alternate: example.valid})).toBe(false);
});

it.each([
    null, {}, {...ruler, kind: 'other'}, {...ruler, instrument: 'other'}, {...ruler, alternate: null},
    {...ruler, scaleLengthCentimetres: 8}, {...ruler, lengthCentimetres: 0}, {...ruler, valid: {startCentimetres: -0}},
    {...tape, alternate: {slackCentimetres: 33}}, {...tape, alternate: {slackCentimetres: 0}},
    {...clock, eventMinutes: [480, 480]}, {...clock, eventMinutes: [480, 1_441]}, {...clock, valid: [479, 487]},
    {...clock, alternate: [479, 488]}, {...clock, alternate: [480, 486]}, {...clock, alternate: [480, ,]},
    {...scale, containerGrams: 0}, {...scale, contentsGrams: -1}, {...scale, alternate: {emptyGrams: 70, loadedGrams: 240}},
    {...jug, fillLitres: 5}, {...jug, alternate: {sightlineMarkLitres: 6}}, {...jug, alternate: {sightlineMarkLitres: 3}}
])('rejects invalid setup observations %#', value => {
    expect(isMeasurementSetupProblem(value)).toBe(false);
});

it('allows a late finish and a low sightline as the alternate setups', () => {
    expect(isMeasurementSetupProblem({...clock, alternate: [480, 489]})).toBe(true);
    expect(isMeasurementSetupProblem({...jug, alternate: {sightlineMarkLitres: 2}})).toBe(true);
});
