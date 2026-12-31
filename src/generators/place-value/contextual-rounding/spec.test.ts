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
