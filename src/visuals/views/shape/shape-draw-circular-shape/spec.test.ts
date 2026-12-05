import {describe, expect, it} from 'vitest';
import {Ability, Area, Scope} from 'edugraph-ts';
import {findSchemaFallbackContractIssues} from '../../../../lib/utils.ts';
import {ShapeDrawCircularShapeViewSchema, spec} from './spec.ts';

describe('shape-draw-circular-shape view spec', () => {
    it('retains the attribute profile and selects each measured construction tool setting exactly', () => {
        const [,resolve, alternatives] = ShapeDrawCircularShapeViewSchema.presentation;
        const attributes = [Area.ShapeClassification, Scope.ShapeAttributes, Ability.ConceptSpecification];
        expect(spec.generalLabels).toEqual([Area.CircularShapeDrawing, Ability.VisualArticulation]);
        expect(findSchemaFallbackContractIssues(ShapeDrawCircularShapeViewSchema)).toEqual([]);
        expect(alternatives).toEqual([attributes, [], [Scope.DigitalGeometryTool], [Scope.PhysicalRuler, Scope.Compass]]);
        expect(alternatives.map(labels => resolve([...labels]))).toEqual(['attributes', 'freehand', 'digital', 'physical-tools']);
    });
});
