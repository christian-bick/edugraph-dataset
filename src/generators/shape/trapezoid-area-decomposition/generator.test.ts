import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isTrapezoidAreaDecompositionProblem} from '../../../types/problem-guards/trapezoid-area-decomposition.ts';
import {TrapezoidAreaDecompositionGenerator} from './generator.ts';

const generator = new TrapezoidAreaDecompositionGenerator();
const areaOf = (width: number, a: number, b: number) => width * Math.min(a, b) + width * Math.abs(a - b) / 2;

it('draws two nonrectangular trapezoids with exact measures and a replayable total', () => {
    const shapes = new Set<string>();
    for (let seed = 0; seed <= 40; seed++) {
        setSeed(seed);
        const {data} = generator.generate();
        expect(isTrapezoidAreaDecompositionProblem(data)).toBe(true);
        const [left, right] = data.widths;
        const [a, b, c] = data.heights;
        expect(a).not.toBe(b);
        expect(b).not.toBe(c);
        const pieceAreas = data.pieceAreas.map(area => area.numerator / area.denominator);
        expect(pieceAreas).toEqual([areaOf(left, a, b), areaOf(right, b, c)]);
        expect(data.totalArea.numerator / data.totalArea.denominator).toBe(areaOf(left + right, a, c));
        setSeed(seed);
        expect(generator.generate().data).toEqual(data);
        shapes.add(`${left},${right};${a},${b},${c}`);
    }
    expect(shapes.size).toBeGreaterThan(3);
});

it('rejects a kink in the outline and rejects an incorrect area witness', () => {
    setSeed(12);
    const {data} = generator.generate();
    const [left, right] = data.widths;
    expect(isTrapezoidAreaDecompositionProblem({...data, widths: [left, right + 1]})).toBe(false);
    expect(isTrapezoidAreaDecompositionProblem({...data, totalArea: {numerator: 0, denominator: 1}})).toBe(false);
});
