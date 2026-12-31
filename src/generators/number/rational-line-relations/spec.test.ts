import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {finalizeAnnotationLabels, resolvedAnnotationAreas} from '../../../lib/final-annotations.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-07.ts';
import {spec as directedSum} from '../../../visuals/views/numbers/rational-directed-sum-explanation/spec.ts';
import {spec as inverse} from '../../../visuals/views/numbers/subtraction-as-inverse-explanation/spec.ts';
import {RationalLineRelationsGenerator} from './generator.ts';
import {RationalLineRelationsGeneratorSchema as schema, spec} from './spec.ts';

it('provides the exact mathematics and complete scoped annotations for the Grade 7 line targets', () => {
    const prefixes = ['7.NS.A.1b-explain-directed-sum', '7.NS.A.1c-subtract-as-inverse-addition'];
    const targets = [...activeTargets, ...implementationTodos].filter(target =>
        prefixes.some(prefix => target.id.startsWith(prefix + '~')));
    expect(targets).toHaveLength(2);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    expect(spec.generalLabels).not.toContain(Scope.Numberline);
    for (const target of targets) {
        const relation = target.labels.includes(Area.Subtraction) ? 'subtract-as-inverse' : 'directed-sum';
        expect(schema.relation[1](target.labels)).toBe(relation);
        expect(normalizeSchemaChoices(schema, target.labels, 'generator')[0]?.alternatives).toHaveLength(1);
        const sample = generateWithLabels(new RationalLineRelationsGenerator(), target.labels);
        expect(sample?.data.relation).toBe(relation);
        expect(sample?.labels).toContain(Area.Addition);
        expect(sample?.labels.includes(Area.AbsoluteNumberMagnitude)).toBe(relation === 'directed-sum');
        expect(sample?.labels.includes(Area.InverseElement)).toBe(relation === 'subtract-as-inverse');
        const view = relation === 'directed-sum' ? directedSum : inverse;
        const raw = [...spec.generalLabels, ...sample!.labels, ...view.generalLabels];
        const labels = finalizeAnnotationLabels(raw);
        const coverage = assessLabelDependencyCoverage({generatorId: spec.generatorId, viewId: view.viewId,
            kind: 'sample', labels, resolvedAreas: resolvedAnnotationAreas(raw)});
        expect(coverage.status).toBe(view === directedSum ? 'checked' : 'outside_policy_scope');
        expect(labels.includes(Scope.SingleFrameOfReference)).toBe(view === directedSum);
        expect(coverage.failures).toEqual([]);
    }
});

it('selects distance for both Grade 7 tasks through the exact labelled profile', () => {
    const prefixes = ['7.NS.A.1c-show-distance-rule', '7.NS.A.1c-apply-distance-rule'];
    const targets = [...activeTargets, ...implementationTodos].filter(target =>
        prefixes.some(prefix => target.id.startsWith(prefix + '~')));
    expect(targets).toHaveLength(2);
    expect(schema.relation[2]).toEqual([
        [Area.Addition, Area.AbsoluteNumberMagnitude],
        [Area.Subtraction, Area.Addition, Area.InverseElement]
    ]);
    const evaluator = createLabelDependencyEvaluator();
    for (const target of targets) {
        expect(schema.relation[1](target.labels)).toBe('distance');
        expect(normalizeSchemaChoices(schema, target.labels, 'generator')[0]?.alternatives).toHaveLength(1);
        const sample = generateWithLabels(new RationalLineRelationsGenerator(), target.labels);
        expect(sample?.data.relation).toBe('distance');
        expect(sample?.labels).toEqual(expect.arrayContaining([Area.DistanceCalculation, Area.AbsoluteNumberMagnitude, Area.Subtraction]));
        const annotations = evaluator.evaluate([...new Set([...target.labels, ...spec.generalLabels!, ...sample!.labels])]);
        expect(annotations.errors).toEqual([]);
        expect(annotations.conflicts).toEqual([]);
        expect(annotations.assessments.filter(item => item.status === 'missing')).toEqual([]);
    }
});
