import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {FunctionComparison, FunctionIntersectionRoot, FunctionPairFamily} from '../../../types/function-intersection-problems.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {FunctionIntersectionProblem} from '../../../types/problems.ts';
import {FunctionIntersectionsGeneratorSchema, type FunctionIntersectionsGeneratorConfig as Config} from './spec.ts';

const id = 'function-intersections';
const extent = 5;
const choose = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)]!;
const families: readonly FunctionPairFamily[] = ['linear', 'quadratic', 'touching-quadratic', 'rational', 'absolute', 'exponential', 'logarithmic'];
type Pair = {evaluate: (x: number) => FunctionComparison; rootOffsets: readonly number[]; level: number};

function pair(family: FunctionPairFamily, h: number, v: number): Pair {
    const level = family === 'linear' ? choose([1, 2, 4, 5]) : family === 'exponential' ? choose([1.4, 2.5, 3.5])
        : family === 'logarithmic' ? choose([0.5, 1.25, 1.5]) : family === 'absolute' ? choose([1.25, 2.4, 3.75])
        : family === 'touching-quadratic' ? 0 : family === 'quadratic' ? choose([1.5, 2, 3]) : choose([2, 3, 5]);
    const horizontal = (x: number, f: number | null): FunctionComparison => ({x, f: f === null ? null : f + v, g: v + level});
    switch (family) {
        case 'linear': return {level, rootOffsets: [level / 3], evaluate: x => ({x, f: 2 * (x - h) + v, g: -(x - h) + v + level})};
        case 'quadratic':
        case 'touching-quadratic': return {level, rootOffsets: level === 0 ? [0] : [-Math.sqrt(level), Math.sqrt(level)],
            evaluate: x => horizontal(x, (x - h) ** 2)};
        case 'absolute': return {level, rootOffsets: [-level / 2, level / 2], evaluate: x => horizontal(x, 2 * Math.abs(x - h))};
        case 'rational': return {level, rootOffsets: [-Math.sqrt(level), Math.sqrt(level)],
            evaluate: x => ({x, f: x === h ? null : level / (x - h) + v, g: x - h + v})};
        case 'exponential': return {level, rootOffsets: [Math.log2(level)], evaluate: x => horizontal(x, 2 ** (x - h))};
        case 'logarithmic': return {level, rootOffsets: [2 ** level], evaluate: x => horizontal(x, x > h ? Math.log2(x - h) : null)};
    }
}

function rootEvidence(x: number, pair: Pair, touching: boolean): FunctionIntersectionRoot {
    const {evaluate} = pair;
    const common = evaluate(x);
    const result = {point: {x, y: common.g}, roundedX: x.toFixed(1), manner: touching ? 'touching' as const : 'crossing' as const};
    if (touching) {
        // The displayed square attains its minimum zero at the vertex; there is no sign-changing bracket.
        return {...result, refinements: [0.25, 0.0625, 0.0078125].map(radius => [evaluate(x - radius), evaluate(x + radius)] as const)};
    }
    let a = evaluate(Math.floor(2 * x) / 2), b = evaluate(Math.floor(2 * x) / 2 + 0.5);
    const difference = (row: FunctionComparison) => {
        if (row.f === null) throw new GeneratorValidationError(id, 'A root bracket must stay on one continuous branch.');
        return row.f - row.g;
    };
    if (difference(a) * difference(b) > 0) throw new GeneratorValidationError(id, 'Crossing requires a sign-changing bracket.');
    const refinements: [FunctionComparison, FunctionComparison][] = [[a, b]];
    for (let step = 1; step <= 9; step++) {
        const mid = evaluate((a.x + b.x) / 2);
        const delta = difference(mid);
        if (delta === 0) { a = mid; b = mid; }
        else if (difference(a) * delta <= 0) b = mid;
        else a = mid;
        if (step === 3 || step === 9) refinements.push([a, b]);
    }
    return {...result, refinements};
}

/** Draw the original linear family with a root strictly between successive whole-number trials. */
function exactLinearPair(): FunctionIntersectionProblem {
    const extent = 7;
    const horizontalShift = choose([-3, -2, -1, 0, 1, 2, 3]);
    const verticalShift = choose([-2, -1, 0, 1, 2]);
    const level = choose([-4.5, -1.5, 1.5, 4.5]);
    const x = horizontalShift + level / 3;
    const compare = (x: number) => ({
        x, f: 2 * (x - horizontalShift) + verticalShift, g: -(x - horizontalShift) + verticalShift + level
    });
    const endpoints = [-extent, extent].map(compare);
    const lowerTrial = Math.floor(x);
    const between = [compare(lowerTrial), compare(lowerTrial + 1)] as const;
    const match = compare(x);
    return {
        kind: id, family: 'linear', horizontalShift, verticalShift, level, extent, precision: 1,
        domain: {lower: -extent, upper: extent, lowerOpen: false, excluded: []},
        curves: {f: [endpoints.map(({x, f}) => ({x, y: f}))], g: [endpoints.map(({x, g}) => ({x, y: g}))]},
        table: Array.from({length: 2 * extent + 1}, (_, n) => compare(n - extent)),
        roots: [{
            point: {x, y: match.g}, roundedX: x.toFixed(1), manner: 'crossing',
            refinements: [between, [between[0], match], [match, match]]
        }]
    };
}

/** The common linear term gives a genuine line and preserves exact half-unit intersections. */
function exactQuadraticPair(): FunctionIntersectionProblem {
    const extent = 8;
    const horizontalShift = choose([-1.5, -0.5, 0.5, 1.5]);
    const verticalShift = choose([-2, -1, 0]);
    const quadraticLinearSlope = choose([-1, 0, 1]);
    const radius = choose([0, 1, 2]);
    const level = radius ** 2;
    const evaluate = (x: number) => ({
        x,
        f: (x - horizontalShift) ** 2 + quadraticLinearSlope * x + verticalShift,
        g: quadraticLinearSlope * x + verticalShift + level
    });
    const endpoints = [-extent, extent].map(evaluate);
    const points = Array.from({length: 32 * extent + 1}, (_, index) => evaluate(index / 16 - extent));
    const roots = (radius ? [horizontalShift - radius, horizontalShift + radius] : [horizontalShift]).map(x => {
        const row = evaluate(x), low = evaluate(Math.floor(x)), high = evaluate(Math.floor(x) + 1);
        return {
            point: {x, y: row.g}, roundedX: x.toFixed(1), manner: radius ? 'crossing' : 'touching',
            refinements: [[low, high], [low, row], [row, row]]
        } satisfies FunctionIntersectionRoot;
    });
    return {
        kind: id, family: radius ? 'quadratic' : 'touching-quadratic',
        horizontalShift, verticalShift, quadraticLinearSlope, level, extent, precision: 1,
        domain: {lower: -extent, upper: extent, lowerOpen: false, excluded: []},
        curves: {f: [points.map(({x, f}) => ({x, y: f}))], g: [endpoints.map(({x, g}) => ({x, y: g}))]},
        table: Array.from({length: 2 * extent + 1}, (_, index) => evaluate(index - extent)),
        roots
    };
}

export class FunctionIntersectionsGenerator implements ProblemGenerator<FunctionIntersectionProblem, Config> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = FunctionIntersectionsGeneratorSchema;

    generate(config: Config): ProblemStub<FunctionIntersectionProblem> {
        validateConfigFields(id, config, ['profile']);
        if (config.profile === 'exact-trials' || config.profile === 'exact-graph') return {data: exactLinearPair()};
        if (config.profile === 'exact-quadratic-trials' || config.profile === 'exact-quadratic-graph') return {data: exactQuadraticPair()};
        if (config.profile !== 'correspondence' && config.profile !== 'approximation') throw new GeneratorValidationError(id, 'Unknown function equality profile.');
        const family = choose(config.profile === 'correspondence' ? [...families, 'rational', 'touching-quadratic'] as const : families);
        const horizontalShift = family === 'touching-quadratic' ? choose([-0.625, -0.375, 0.125, 0.625]) : choose([-1, 0, 1]);
        const verticalShift = choose([-1, 0, 1]);
        const functions = pair(family, horizontalShift, verticalShift);
        const lowerOpen = family === 'logarithmic';
        const lower = lowerOpen ? horizontalShift : -extent;
        const excluded = family === 'rational' ? [horizontalShift] : [];
        const domain = {lower, upper: extent, lowerOpen, excluded};
        const stops = [lower, ...excluded, extent];
        const segments = stops.slice(0, -1).map((lo, i) => {
            const hi = stops[i + 1]!, count = Math.ceil((hi - lo) * 32);
            const xs = Array.from({length: count + 1}, (_, n) => lo + (hi - lo) * n / count);
            // Sample close enough to an excluded input that an asymptotic branch actually exits
            // the plotting window instead of appearing to end at its first ordinary grid sample.
            if (functions.evaluate(lo).f === null) xs.splice(1, 0, lo + 1 / 256);
            if (functions.evaluate(hi).f === null) xs.splice(xs.length - 1, 0, hi - 1 / 256);
            return xs.map(functions.evaluate).filter((r): r is FunctionComparison & {f: number} => r.f !== null);
        });
        const curves = {f: segments.map(rows => rows.map(({x, f}) => ({x, y: f}))),
            g: segments.map(rows => rows.map(({x, g}) => ({x, y: g})))};
        const table = Array.from({length: extent - lower + 1}, (_, n) => functions.evaluate(lower + n));
        const roots = functions.rootOffsets.map(offset => rootEvidence(horizontalShift + offset, functions, family === 'touching-quadratic'));
        return {data: {kind: id, family, horizontalShift, verticalShift, level: functions.level, domain, extent, precision: 1, curves, table, roots}};
    }
}
