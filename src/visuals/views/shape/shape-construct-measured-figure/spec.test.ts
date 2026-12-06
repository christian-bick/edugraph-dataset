import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {ConstrainedFigureGeometryGeneratorSchema as generatorSchema, spec as generator} from '../../../../generators/shape/constrained-figure-geometry/spec.ts';
import {planCompatibility} from '../../../../lib/compatibility.ts';
import {normalizeSchemaChoices} from '../../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues} from '../../../../lib/utils.ts';
import {spec as targets} from '../../../../spec/ccss/grade-07.ts';
import {ShapeConstructMeasuredFigureViewSchema as schema, spec as view} from './spec.ts';

it('matches all nine measured constructions with invariant Visual Articulation and the specified tools', () => {
    expect(view.generalLabels).toEqual([Ability.VisualArticulation]);
    expect(schema.presentation[0]).not.toContain(Ability.ConceptSpecification);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    const drawingTargets = targets.filter(target => target.id.startsWith('7.G.A.2-draw-constrained-figures~'));
    expect(drawingTargets).toHaveLength(9);
    for (const {id, labels} of drawingTargets) {
        const fields = [...normalizeSchemaChoices(generatorSchema, labels, 'generator'),
            ...normalizeSchemaChoices(schema, labels, 'view')];
        const decision = planCompatibility({
            identity: {targetId: id, generatorId: generator.generatorId, viewId: view.viewId},
            targetLabels: labels, generatorLabels: generator.generalLabels, viewLabels: view.generalLabels,
            generatorRules: generator.compatibility, viewRules: view.compatibility, fields
        });
        if (!decision.supported) throw new Error(`Could not match ${id}.`);
        const presentation = decision.plan.domains.find(field => field.owner === 'view' && field.field === 'presentation');
        expect(presentation?.alternatives.map(alternative => alternative.labels), id)
            .toEqual([labels.filter(label => schema.presentation[0].some(declared => declared === label)).sort()]);
        const expected = labels.includes(Scope.DigitalGeometryTool) ? 'digital'
            : labels.includes(Scope.PhysicalRuler) ? 'physical-tools' : 'freehand';
        expect(schema.presentation[1](labels)).toBe(expected);
        expect(labels.includes(Area.CircularShapeDrawing)).toBe(labels.includes(Area.Circle));
    }
});
