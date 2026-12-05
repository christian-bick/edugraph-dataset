import {describe, expect, it} from 'vitest';
import {Ability, Area, Scope} from 'edugraph-ts';
import {findSchemaFallbackContractIssues} from '../../../../lib/utils.ts';
import {ShapeDrawLinearShapeViewSchema, spec} from './spec.ts';

describe('shape-draw-linear-shape view spec', () => {
    it('retains the attribute profile and selects each measured construction tool setting exactly', () => {
        const [,resolve, alternatives] = ShapeDrawLinearShapeViewSchema.presentation;
        const attributes = [Area.ShapeClassification, Scope.ShapeAttributes, Ability.ConceptSpecification];
        expect(spec.generalLabels).toEqual([Area.LinearShapeDrawing, Ability.VisualArticulation]);
        expect(findSchemaFallbackContractIssues(ShapeDrawLinearShapeViewSchema)).toEqual([]);
        expect(alternatives).toEqual([attributes, [], [Scope.DigitalGeometryTool], [Scope.PhysicalRuler, Scope.Protractor]]);
        expect(alternatives.map(labels => resolve([...labels]))).toEqual(['attributes', 'freehand', 'digital', 'physical-tools']);
    });
});
