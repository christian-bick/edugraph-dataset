import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {generateWithLabels, labelSetHash} from '../../../lib/utils.ts';
import {AngleMeasurementGenerator} from './generator.ts';
import {AngleMeasurementGeneratorSchema, spec} from './spec.ts';

const cases = [
    {
        expectedHash: '33195220',
        labels: [
            Area.AngleCalculation,
            Scope.DegreeScale,
            Scope.Protractor,
            Ability.ProcedureExecution
        ],
        generatorLabels: [Area.AngleCalculation]
    },
    {
        expectedHash: '6aa57328',
        labels: [
            Area.Angle,
            Scope.DegreeScale,
            Ability.ConceptSpecification,
            Ability.VisualArticulation
        ],
        generatorLabels: []
    }
] as const;

describe('AngleMeasurementGenerator spec integration', () => {
    it('declares only invariant angle mathematics as general labels', () => {
        expect(spec.generalLabels).toEqual([
            Area.Angle,
            Scope.DegreeScale
        ]);
    });

    it('uses the marked-opening family only for a classification request', () => {
        const [, select] = AngleMeasurementGeneratorSchema.useProtractorMeasurement;
        expect(select([Area.AngleCalculation])).toBe(true);
        expect(select([])).toBe(false);
        expect(select([Area.ShapeClassification])).toBe('classify-opening');
        const draw = generateWithLabels(new AngleMeasurementGenerator(), [Area.ShapeClassification], spec);
        expect(draw?.labels).toContain(Area.ShapeClassification);
        expect(draw?.data.openingStartDegrees).toBeDefined();
    });

    it.each(cases)('resolves generator-owned labels for each corrected angle target', ({
        expectedHash,
        generatorLabels,
        labels
    }) => {
        expect(labelSetHash([...labels])).toBe(expectedHash);
        const stub = generateWithLabels(new AngleMeasurementGenerator(), [...labels]);
        expect(stub).not.toBeNull();
        expect(stub!.data).toEqual({angleMeasure: stub!.data.angleMeasure});
        expect(stub!.labels).toEqual(expect.arrayContaining([...generatorLabels]));
        expect(stub!.labels).not.toContain(Ability.ConceptSpecification);
        expect([...new Set(stub!.labels)]).toHaveLength(stub!.labels!.length);
    });
});
