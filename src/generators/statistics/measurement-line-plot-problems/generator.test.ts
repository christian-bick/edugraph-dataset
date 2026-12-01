import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {MeasurementLinePlotProblemsGenerator} from './generator.ts';
import {measurementLinePlotProfiles} from './profiles.ts';
import {measurementLinePlotNumberLabels} from '../measurement-number-claims.ts';
import {finalizeAnnotationLabels} from '../../../lib/final-annotations.ts';

const configurations = measurementLinePlotProfiles.map(entry => ({numberProfile: entry.profile, expectedLabels: entry.labels}));

describe('MeasurementLinePlotProblemsGenerator', () => {
    const generator = new MeasurementLinePlotProblemsGenerator();

    it.each(configurations)('generates the exact selected $numberProfile.id', config => {
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const data = generator.generate(config).data;
            expect(measurementLinePlotNumberLabels(data)).toEqual(finalizeAnnotationLabels(config.expectedLabels.filter(label => !label.includes('/Addition') && !label.includes('/Subtraction') && !label.includes('/Multiplication') && !label.includes('/Division'))));
            const values = data.observationNumerators;
            const sorted = [...values].sort((a, b) => a - b);
            const counts = new Map<number, number>();
            for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
            const frequencies = [...counts.values()].sort((a, b) => b - a);
            expect(data.kind).toBe('beaker-liquid-line-plot');
            expect(data.unit).toBe('cup');
            expect(data.denominator).toBe(config.numberProfile.denominator);
            expect(values).toHaveLength(5);
            expect(values.every(value => Number.isSafeInteger(value)
                && value >= config.numberProfile.denominator && value <= 3 * config.numberProfile.denominator)).toBe(true);
            expect(values.some(value => value % 2 === 1)).toBe(true);
            expect(counts.size).toBeGreaterThanOrEqual(3);
            expect(frequencies[0]).toBeGreaterThanOrEqual(2);
            expect(frequencies[0]).toBeGreaterThan(frequencies[1] ?? 0);
            expect(data.relation.operation).toBe(config.numberProfile.operation);

            switch (data.relation.operation) {
                case 'addition':
                    expect(sorted[0]).toBeLessThan(sorted[1]!);
                    expect(data.relation.operandNumerators).toEqual([sorted[0], sorted[1]]);
                    expect(data.relation.resultNumerator).toBe(sorted[0]! + sorted[1]!);
                    expect(sorted[0]! % 2).not.toBe(sorted[1]! % 2);
                    expect(data.relation.resultNumerator % 2).toBe(1);
                    break;
                case 'subtraction':
                    expect(sorted[3]).toBeLessThan(sorted[4]!);
                    expect(data.relation.minuendNumerator).toBe(sorted[4]);
                    expect(data.relation.subtrahendNumerator).toBe(sorted[1]);
                    expect(data.relation.resultNumerator).toBe(sorted[4]! - sorted[1]!);
                    expect(data.relation.resultNumerator).toBeGreaterThan(0);
                    expect(sorted[4]! % 2).not.toBe(sorted[1]! % 2);
                    expect(data.relation.resultNumerator % 2).toBe(1);
                    break;
                case 'multiplication': {
                    const mode = [...counts].find(([, frequency]) => frequency === frequencies[0])!;
                    expect(data.relation.operandNumerator).toBe(mode[0]);
                    expect(data.relation.frequency).toBe(mode[1]);
                    expect(data.relation.frequency).toBe(3);
                    expect(data.relation.operandNumerator % 2).toBe(1);
                    expect(data.relation.resultNumerator).toBe(mode[0] * mode[1]);
                    expect(data.relation.resultNumerator % 2).toBe(1);
                    break;
                }
                case 'division': {
                    const total = values.reduce((sum, value) => sum + value, 0);
                    expect(data.relation.totalNumerator).toBe(total);
                    expect(data.relation.recipientCount).toBe(5);
                    expect(total % 5).toBe(0);
                    expect(data.relation.shareNumerator).toBe(total / 5);
                    expect(data.relation.shareNumerator % 2).toBe(1);
                    break;
                }
            }

            setSeed(seed);
            expect(generator.generate(config).data).toEqual(data);
        }
    });

    it.each([
        ['addition', 8],
        ['subtraction', 2],
        ['multiplication', 4],
        ['division', 4]
    ] as const)('varies bounded half-unit %s plots', (operation, minimumPlots) => {
        const plots = new Set<string>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const options = measurementLinePlotProfiles.filter(entry => entry.profile.denominator === 2 && entry.profile.operation === operation);
            const data = generator.generate({numberProfile: options[seed % options.length]!.profile}).data;
            plots.add([...data.observationNumerators].sort((a, b) => a - b).join(','));
        }
        expect(plots.size).toBeGreaterThanOrEqual(minimumPlots);
    });

    it('rejects empty, malformed, and unsupported configuration', () => {
        const numberProfile = measurementLinePlotProfiles[0]!.profile;
        const valid = {numberProfile};
        expect(() => generator.generate({})).toThrow();
        expect(() => generator.generate(null as never)).toThrow();
        for (const invalid of [{...valid, numberProfile: {...numberProfile, denominator: 3}},
            {...valid, numberProfile: {...numberProfile, operation: 'averaging'}},
            {numberProfile: undefined}, {numberProfile: {id: 'unknown'}}]) {
            expect(() => generator.generate(invalid as never)).toThrow();
        }
    });
});
