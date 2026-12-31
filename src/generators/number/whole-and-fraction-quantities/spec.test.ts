import {Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {extractConfig} from '../../../lib/utils.ts';
import {WholeAndFractionQuantitiesGeneratorSchema, spec} from './spec.ts';

it('provides both whole counts and fractions of measured units from one mathematical contract', () => {
    expect(spec.generalLabels).toContain(Scope.IntegerNumbers);
    expect(spec.generalLabels).toContain(Scope.ProperFractions);
    expect(extractConfig(WholeAndFractionQuantitiesGeneratorSchema, [Scope.IntegerNumbers, Scope.FractionNumbers]).config).toEqual({});
});
