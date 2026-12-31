import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {ContextualRoundingGenerator} from './generator.ts';

it('resolves the whole-number rounding profile', () => {
    const labels = [Area.IntegerRounding, Scope.IntegerNumbers];
    const draw = generateWithLabels(new ContextualRoundingGenerator(), labels);
    expect(draw?.data.unitsPerWhole).toBe(1);
    expect(draw?.labels).toEqual(labels);
});

it('requires the explicit decimal profile and keeps the existing integer completion', () => {
    const generator = new ContextualRoundingGenerator();
    const labels = [Area.DecimalRounding, Scope.DecimalNumbers];
    const draw = generateWithLabels(generator, labels);
    expect(draw?.data.unitsPerWhole).toBe(1000);
    expect(draw?.labels).toEqual(labels);
    expect(generateWithLabels(generator, [])?.data.unitsPerWhole).toBe(1);
});
