import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {ScientificMeasurementsGeneratorSchema as schema, spec} from './spec.ts';

it('declares its owned mathematics', () => {
    for (const [sign, bound] of [[Scope.NumbersWithNegatives, Scope.NumbersSmaller1000],
        [Scope.NumbersWithoutNegatives, Scope.NumbersSmaller10000]]) {
        const [domain] = normalizeSchemaChoices(schema, [sign], 'generator');
        expect(domain.alternatives).toHaveLength(1);
        expect(domain.alternatives[0].labels).toContain(bound);
    }
    expect(spec.generalLabels).toEqual([Area.UnitScaleRelation, Scope.MultipleFramesOfReference, Area.UnitConversion, Scope.NumbersWithZero]);
});
