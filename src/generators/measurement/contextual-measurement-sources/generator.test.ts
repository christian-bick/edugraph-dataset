import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isContextualMeasurementSourceProblem} from '../../../types/problem-guards/contextual-measurement-source.ts';
import {ContextualMeasurementSourcesGenerator} from './generator.ts';

const generator = new ContextualMeasurementSourcesGenerator();

describe('contextual measurement sources', () => {
    it.each(['length', 'mass'] as const)('builds exact, varied %s records, methods and outcomes', measure => {
        const methodCases = new Set<string>();
        const outcomeCases = new Set<string>();
        let equalToLimit = false;
        for (let seed = 0; seed < 100; seed++) {
            setSeed(seed);
            const {data} = generator.generate({measure});
            expect(isContextualMeasurementSourceProblem(data)).toBe(true);
            expect(data.measure).toBe(measure);
            const values = data.measure === 'length'
                ? data.objects.map(object => object.lengthHundredths)
                : data.objects.map(object => object.loadedHundredths);
            const {outcome, method} = data;
            expect(outcome.totalHundredths).toBe(values[0]! + values[1]!);
            expect(method.requiredMaximumHundredths).toBe(Math.max(...values));
            const setupFits = method.setup === 'zero-aligned' || method.setup === 'fully-supported';
            methodCases.add(`${method.rangeFits} ${method.resolutionFits} ${setupFits}`);
            outcomeCases.add(`${outcome.withinLimit} ${outcome.proposedWithinLimit}`);
            equalToLimit ||= outcome.limitHundredths === outcome.totalHundredths;
        }
        expect(methodCases.size).toBe(8);
        expect(outcomeCases.size).toBe(4);
        expect(equalToLimit).toBe(true);
    });

    it('replays a recorded scene exactly for a given seed', () => {
        setSeed(52);
        const first = generator.generate({measure: 'mass'});
        setSeed(52);
        expect(generator.generate({measure: 'mass'})).toEqual(first);
    });

    it('rejects missing and unsupported measurement kinds', () => {
        expect(() => generator.generate({measure: undefined})).toThrow('measure');
        expect(() => generator.generate({measure: 'temperature'} as never)).toThrow('Expected length or mass');
    });
});
