import {afterEach, describe, expect, it, vi} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import * as rng from '../../../lib/random.ts';
import {comparisonProfiles} from './profiles.ts';
import {
    FractionParts,
    LegacyFractionComparisonProblem,
    UnlikeFractionComparisonProblem
} from '../../../types/problems.ts';
import {FractionComparisonGenerator} from './generator.ts';

const denominators = [2, 3, 4, 6, 8] as const satisfies readonly FractionParts[];
afterEach(() => vi.restoreAllMocks());

const fractionKey = ({numerator, denominator}: {numerator: number; denominator: number}) =>
    `${numerator}/${denominator}`;

const expectCoherentProblem = (problem: LegacyFractionComparisonProblem) => {
    expect(problem.task).toBe('compare-fractions');
    expect(denominators).toContain(problem.first.denominator);
    expect(denominators).toContain(problem.second.denominator);
    expect(problem.first.numerator).toBeGreaterThan(0);
    expect(problem.second.numerator).toBeGreaterThan(0);
    expect(problem.first.numerator).toBeLessThan(problem.first.denominator);
    expect(problem.second.numerator).toBeLessThan(problem.second.denominator);
    expect(fractionKey(problem.first)).not.toBe(fractionKey(problem.second));
    expect(problem.sharedWhole).toBe(1);
    const firstValue = problem.first.numerator / problem.first.denominator;
    const secondValue = problem.second.numerator / problem.second.denominator;
    if (problem.relation === 'greater') expect(firstValue).toBeGreaterThan(secondValue);
    else expect(firstValue).toBeLessThan(secondValue);
};

const benchmarkSign = (numerator: number, denominator: number) => {
    const difference = 2 * numerator - denominator;
    return difference > 0 ? 'greater' : difference < 0 ? 'less' : 'equal';
};

const expectCoherentUnlikeProblem = (problem: UnlikeFractionComparisonProblem) => {
    expect(problem.task).toBe('compare-unlike-fractions');
    expect(problem.first.numerator).not.toBe(problem.second.numerator);
    expect(problem.first.denominator).not.toBe(problem.second.denominator);
    expect(problem.first.numerator).toBeGreaterThan(0);
    expect(problem.second.numerator).toBeGreaterThan(0);
    expect(problem.first.numerator).toBeLessThan(problem.first.denominator);
    expect(problem.second.numerator).toBeLessThan(problem.second.denominator);
    expect(problem.sharedWhole).toBe(1);
    expect(problem.strategy).toBe('benchmark-half');
    expect(problem.benchmark).toEqual({
        numerator: 1,
        denominator: 2
    });

    const crossProductDifference = problem.first.numerator * problem.second.denominator
        - problem.second.numerator * problem.first.denominator;
    const expectedRelation = crossProductDifference > 0
        ? 'greater'
        : crossProductDifference < 0
            ? 'less'
            : 'equal';
    expect(problem.relation).toBe(expectedRelation);
    expect(problem.firstBenchmarkRelation).toBe(benchmarkSign(
        problem.first.numerator,
        problem.first.denominator
    ));
    expect(problem.secondBenchmarkRelation).toBe(benchmarkSign(
        problem.second.numerator,
        problem.second.denominator
    ));
    if (problem.relation === 'greater') {
        expect(problem.firstBenchmarkRelation).toBe('greater');
        expect(problem.secondBenchmarkRelation).toBe('less');
    } else if (problem.relation === 'less') {
        expect(problem.firstBenchmarkRelation).toBe('less');
        expect(problem.secondBenchmarkRelation).toBe('greater');
    } else {
        expect(problem.firstBenchmarkRelation).toBe('equal');
        expect(problem.secondBenchmarkRelation).toBe('equal');
    }
};

describe('FractionComparisonGenerator', () => {
    const generator = new FractionComparisonGenerator();

    it('rejects incomplete or mixed mathematical profiles before drawing', () => {
        const draw = vi.spyOn(rng, 'random');
        const base = comparisonProfiles[0]!.value;
        for (const profile of [null, {}, {...base, candidateIndices: []}, {...base, candidateIndices: [0, -1]}])
            expect(() => generator.generate({numberProfile: profile} as never)).toThrow();
        expect(draw).not.toHaveBeenCalled();
    });

    it('emits coherent question evidence and replays the seeded math for every admitted selection', () => {
        for (const profile of comparisonProfiles) {
            for (const seed of [0, 7, 42]) {
                setSeed(seed);
                const result = generator.generate({numberProfile: profile.value});
                const continuation = rng.random();
                setSeed(seed);
                expect(generator.generate({numberProfile: profile.value})).toEqual(result);
                expect(rng.random()).toBe(continuation);
                expect(Object.keys(result)).toEqual(['data']);
                if (result.data.task === 'compare-unlike-fractions') expectCoherentUnlikeProblem(result.data);
                else expectCoherentProblem(result.data);
            }
        }
    });
});
