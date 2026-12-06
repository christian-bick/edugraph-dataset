import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-07.ts';
import {ConstrainedFigureGeometryGeneratorSchema as schema, spec} from './spec.ts';

describe('constrained figure drawing capabilities', () => {
    it('admits each authored Grade 7 drawing family and keeps tools and learner action view-owned', () => {
        expect(spec.generalLabels).toEqual([]);
        expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
        const targets = [...activeTargets, ...implementationTodos].filter(target => target.id.startsWith('7.G.A.2-draw-constrained-figures~'));
        expect(targets).toHaveLength(9);
        for (const {labels} of targets) {
            const [area, qualifier, form] = labels.includes(Area.Circle) ? [Area.Circle, Scope.ProvidedMeasurement, 'circle']
                : labels.includes(Area.Triangle) ? [Area.Triangle, Scope.ProvidedMeasurement, 'triangle']
                    : [Area.Polygon, Area.ParallelismRelation, 'right-trapezoid'];
            const [domain] = normalizeSchemaChoices(schema, labels, 'generator');
            expect(domain.alternatives).toHaveLength(1);
            expect(domain.alternatives[0].labels).toEqual([area, qualifier].sort());
            expect(schema.form[1](labels)).toBe(form);
        }
        for (const label of [Scope.Compass, Scope.Protractor, Scope.PhysicalRuler, Scope.DigitalGeometryTool,
            Area.LinearShapeDrawing, Area.CircularShapeDrawing, Ability.VisualArticulation]) {
            expect(schema.form[0]).not.toContain(label);
        }
    });
});
