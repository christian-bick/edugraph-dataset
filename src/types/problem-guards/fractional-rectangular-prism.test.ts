import {expect, it} from 'vitest';
import {fractionalPrismLiteral} from '../../visuals/views/measure/fractional-prism-fixtures.ts';
import {isFractionalRectangularPrismVolumeProblem} from './fractional-rectangular-prism.ts';

it('requires the complete packing to account for every cube', () => {
    expect(isFractionalRectangularPrismVolumeProblem(fractionalPrismLiteral)).toBe(true);
    expect(isFractionalRectangularPrismVolumeProblem({...fractionalPrismLiteral,
        occupiedCells: fractionalPrismLiteral.occupiedCells.slice(1)})).toBe(false);
});
