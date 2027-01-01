import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {isPlanarLinearSystemProblem} from '../../../types/problem-guards/planar-linear-system.ts';
import {PlanarLinearSystemsGenerator} from './generator.ts';

const generator = new PlanarLinearSystemsGenerator();

it.each(['trials', 'method-comparison'] as const)('builds coherent exact %s evidence, including matches and estimates', profile => {
    const kinds = new Set<boolean>();
    const starts = new Set<number>();
    for (let seed = 0; seed < 180; seed++) {
        setSeed(seed);
        const {data} = generator.generate({profile});
        expect(isPlanarLinearSystemProblem(data)).toBe(true);
        expect(data.solution.kind).toBe('one');
        const {rows} = data.trialStudy!;
        expect(rows).toHaveLength(profile === 'trials' ? 5 : 3);
        const [first, second] = data.lines;
        const matching = rows.filter(row => row.matches);
        expect(matching.length).toBeLessThanOrEqual(1);
        if (profile === 'trials') expect(matching).toHaveLength(1);
        for (const [index, row] of rows.entries()) {
            expect(row.x).toBe(rows[0]!.x + index);
            expect(first.a * row.x + first.b * row.y).toBe(first.c);
            expect(second.a * row.x + second.b * row.y).toBe(row.secondLeft);
            expect(row.matches).toBe(row.secondLeft === second.c);
        }
        kinds.add(matching.length === 1);
        starts.add(rows[0]!.x);
        expect(isPlanarLinearSystemProblem({...data, trialStudy: {...data.trialStudy, rows: [
            {...rows[0], secondLeft: rows[0]!.secondLeft + 1}, ...rows.slice(1)
        ]}})).toBe(false);
    }
    expect(kinds).toEqual(new Set(profile === 'trials' ? [true] : [false, true]));
    expect(starts.size).toBeGreaterThan(3);
});

it('resolves both authored mathematical profiles directly', () => {
    expect(generateWithLabels(generator, [Area.SystemSolving])?.data.profile).toBe('method-comparison');
    expect(generateWithLabels(generator, [Area.SystemSolving, Area.RelationSatisfaction, Area.NumericSubstitution])?.data.profile).toBe('trials');
});
