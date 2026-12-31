import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {generateWithLabels, labelSetHash} from '../../../lib/utils.ts';
import {ShapeLineSymmetryGenerator} from './generator.ts';
import {spec} from './spec.ts';

const generator = new ShapeLineSymmetryGenerator();

describe('ShapeLineSymmetryGenerator spec integration', () => {
    it('declares the corrected invariant reflective-fold capabilities', () => {
        expect(spec.generalLabels).toEqual([Area.ShapeReflection, Scope.Foldable]);
    });

    it('resolves the corrected Grade 4 identification target', () => {
        const labels = [
            Area.ShapeReflection,
            Scope.Foldable,
            Ability.ConceptClassification,
            Ability.VisualRecognition
        ];
        expect(labelSetHash(labels)).toBe('245bc791');
        const stub = generateWithLabels(generator, labels);
        expect(stub).not.toBeNull();
        expect(stub!.data.figures.filter(figure => figure.validAxes.length === 0)).toHaveLength(2);
        expect(stub!.labels).not.toContain(Ability.ConceptClassification);
        expect(stub!.labels).not.toContain(Ability.VisualRecognition);
    });

    it('resolves the corrected Grade 4 drawing target', () => {
        const labels = [
            Area.ShapeReflection,
            Scope.Foldable,
            Ability.VisualArticulation
        ];
        expect(labelSetHash(labels)).toBe('4b67d8c7');
        const stub = generateWithLabels(generator, labels);
        expect(stub).not.toBeNull();
        expect(stub!.data.figures.filter(figure => figure.validAxes.length > 0)).toHaveLength(3);
        expect(stub!.labels).not.toContain(Ability.VisualArticulation);
    });

    it('selects a whole-figure transformation witness for the two mathematical reflection premises', () => {
        const labels = [Area.ShapeReflection, Area.Reflection, Area.SymmetryRelation, Scope.Foldable,
            Ability.SpatialInterpretation, Ability.TextualArticulation];
        const stub = generateWithLabels(generator, labels);
        expect(stub?.data.reflectionWitness).toBeDefined();
        expect(stub?.labels).toEqual(expect.arrayContaining([Area.Reflection, Area.SymmetryRelation]));
        expect(stub?.labels).not.toContain(Ability.SpatialInterpretation);
        expect(stub?.labels).not.toContain(Ability.TextualArticulation);
    });
});
