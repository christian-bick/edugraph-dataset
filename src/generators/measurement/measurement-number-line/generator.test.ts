import {Scope} from 'edugraph-ts';
import {describe, expect, it, vi} from 'vitest';
import * as rng from '../../../lib/random.ts';
import {hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {isValidMeasurementNumberLineProblem, getMeasurementNumberLinePresentation} from '../../../visuals/views/measurement/measurement-number-line/helpers.ts';
import {MeasurementNumberLineGenerator} from './generator.ts';
import {measurementLineCaseCount, measurementLineFrameAt, measurementLineRangeProfiles} from './numeric-domain.ts';

import {measurementLineProfiles} from './profiles.ts';

const kinds = ['length', 'time', 'liquid-volume', 'weight', 'money'] as const;

describe('MeasurementNumberLineGenerator', () => {
    it('retains all80 lines and original within-profile probabilities over100 weighted source tickets', () => {
        const expected = new Map<string, number>(), seen = new Map<string, number>();
        for (const measurementKind of kinds) {
            for (const tickCount of [4, 8, 10]) for (let targetIndex = 2; targetIndex < tickCount; targetIndex++) {
                expected.set([measurementKind, tickCount === 10 ? 'decimal' : 'fraction', tickCount, targetIndex].join(':'),
                    tickCount === 4 ? 3 : 1);
            }
        }
        const generator = new MeasurementNumberLineGenerator(), draw = vi.spyOn(rng, 'random');
        let tickets = 0;
        try {
            for (const measurementKind of kinds) for (const numberKind of ['fraction', 'decimal'] as const) {
                for (const {range} of measurementLineRangeProfiles) {
                    const count = measurementLineCaseCount(numberKind, range);
                    const choices = measurementLineProfiles.filter(({value}) => value.measurementKind === measurementKind
                        && value.numberKind === numberKind && value.range.max === range.max);
                    for (const {value: numberProfile, labels, mass} of choices) for (const [index] of numberProfile.tickets.entries()) {
                        expect(mass).toBe(numberProfile.tickets.length / count);
                        draw.mockClear().mockReturnValue((index + 0.5) / numberProfile.tickets.length);
                        const {data} = generator.generate({numberProfile});
                        expect(isValidMeasurementNumberLineProblem(data)).toBe(true);
                        const tickCount = data.tickValues.length - 1;
                        if (numberKind === 'fraction') {
                            const interval = data.tickValues[1]!, target = data.tickValues[data.targetIndex]!;
                            for (const [d, label] of [[2, Scope.HalfFractions], [4, Scope.QuarterFractions], [8, Scope.EighthFractions]] as const) {
                                expect(labels.includes(label)).toBe(interval.denominator === d || target.denominator === d);
                            }
                            expect(labels).toContain(Scope.UnitFractions);
                            expect(labels.includes(Scope.NonUnitFractions)).toBe(target.numerator > 1);
                            expect(labels).not.toContain(Scope.CommonDenominator);
                            expect(labels).not.toContain(Scope.UnlikeDenominators);
                        } else {
                            expect(labels).toContain(measurementKind === 'money' ? Scope.HundredthDecimals : Scope.TenthDecimals);
                            expect(labels).not.toContain(Scope.TenthFractions);
                        }
                        expect(labels).toContain(Scope.IntegerNumbers);
                        const key = [measurementKind, numberKind, tickCount, data.targetIndex].join(':');
                        seen.set(key, (seen.get(key) ?? 0) + 1);
                        const values = data.tickValues.map(value => value.numerator / value.denominator);
                        expect(hasCanonicalRangeWitness([...values, data.targetIndex], range)).toBe(true);
                        const presentation = getMeasurementNumberLinePresentation(data);
                        expect(presentation.explanation).toContain(`count ${data.targetIndex} equal intervals`);
                        expect(Object.keys(data).sort()).toEqual(['measurementKind', 'numberKind', 'targetIndex', 'tickValues', 'unitId']);
                        expect(draw).toHaveBeenCalledTimes(1);
                        tickets++;
                    }
                }
            }
            expect(seen).toEqual(expected);
            expect(seen.size).toBe(80);
            expect(tickets).toBe(100);
            expect(measurementLineRangeProfiles.map(({range}) => measurementLineCaseCount('fraction', range))).toEqual([10, 2]);
            expect(measurementLineRangeProfiles.map(({range}) => measurementLineCaseCount('decimal', range))).toEqual([4, 4]);
        } finally { draw.mockRestore(); }
    });

    it('rejects malformed configurations, profiles and ticket indices before sampling', () => {
        const generator = new MeasurementNumberLineGenerator(), draw = vi.spyOn(rng, 'random');
        const range = measurementLineRangeProfiles[0]!.range;
        try {
            for (const config of [null, {}, {measurementKind: 'distance', numberKind: 'fraction'},
                {measurementKind: 'length', numberKind: 'integer'}, {measurementKind: 'length', numberKind: 'fraction'},
                {measurementKind: 'length', numberKind: 'fraction', range: {min: 0, max: 5}}]) {
                expect(() => generator.generate(config as never)).toThrow();
            }
            const valid = measurementLineProfiles[0]!.value;
            for (const numberProfile of [{...valid, tickets: []}, {...valid, tickets: [-1]}, {...valid, range: {...valid.range, min: 5}}])
                expect(() => generator.generate({numberProfile})).toThrow(/complete measurement-line number profile/);
            for (const index of [-1, 0.5, measurementLineCaseCount('fraction', range)]) {
                expect(() => measurementLineFrameAt('fraction', range, index)).toThrow();
            }
            expect(measurementLineCaseCount('fraction', {...range, min: 5})).toBe(0);
            expect(draw).not.toHaveBeenCalled();
        } finally { draw.mockRestore(); }
    });

    it('replays the selected line and random continuation exactly', () => {
        const generator = new MeasurementNumberLineGenerator();
        const config = {numberProfile: measurementLineProfiles.find(({value}) => value.measurementKind === 'money'
            && value.numberKind === 'decimal' && value.range.max === 10)!.value};
        rng.setSeed('measurement-line');
        const first = generator.generate(config), continuation = rng.random();
        rng.setSeed('measurement-line');
        expect(generator.generate(config)).toEqual(first);
        expect(rng.random()).toBe(continuation);
    });
});
