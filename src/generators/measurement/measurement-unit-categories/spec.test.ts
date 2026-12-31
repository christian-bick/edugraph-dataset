import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {MeasurementUnitCategoriesGenerator} from './generator.ts';
import {spec} from './spec.ts';

const profiles = [
    ['price', [Scope.Euro, Scope.MajorDenomination, Scope.HundredthDenomination]],
    ['length', [Scope.KilometerScale, Scope.MeterScale, Scope.CentimeterScale]],
    ['duration', [Scope.HourIntervals, Scope.MinuteIntervals, Scope.SecondIntervals]],
    ['capacity', [Scope.LiterScale, Scope.MilliliterScale]],
    ['mass', [Scope.KilogramScale, Scope.GramScale]]
] as const;

describe('unit category labels', () => {
    it.each(profiles)('selects the complete %s bundle and lets consumers own the learner action', (category, scopes) => {
        const generator = new MeasurementUnitCategoriesGenerator();
        const labels = [Area.UnitDimensionality, ...scopes];
        setSeed(category);
        const original = generateWithLabels(generator, labels);
        setSeed(category);
        const classification = generateWithLabels(generator, [...labels, Ability.ConceptClassification]);
        expect(spec.generalLabels).toEqual([Area.UnitDimensionality, Scope.IntegerNumbers, Scope.NumbersSmaller10,
            Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero]);
        expect(classification).toEqual(original);
        expect(classification?.data.category).toBe(category);
        expect(classification?.labels).toEqual(expect.arrayContaining([...scopes]));
        expect(classification?.labels).not.toContain(Ability.ConceptClassification);
    });
});
