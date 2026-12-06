import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-07.ts';
import {isConstrainedTriangleClassificationProblem} from '../../../types/problem-guards/constrained-triangle-classification.ts';
import {spec as view, TriangleDeterminationClassificationViewSchema} from '../../../visuals/views/geometry/triangle-determination-classification/spec.ts';
import {TriangleDeterminationGeometryGenerator} from './generator.ts';
import {spec, TriangleDeterminationGeometryGeneratorSchema as schema} from './spec.ts';

const targets = [...activeTargets, ...implementationTodos].filter(({id}) => id.startsWith('7.G.A.2-classify-triangle-solutions~'));

it('resolves all six approved Grade 7 classification permutations with complete sample annotations', () => {
    expect(targets).toHaveLength(6);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    expect(spec.generalLabels).toEqual([Area.Triangle, Area.CongruenceRelation, Area.SolutionSet]);
    const observed = new Set<string>();
    for (const target of targets) {
        const fields = normalizeSchemaChoices(schema, target.labels, 'generator');
        expect(fields).toHaveLength(1);
        expect(fields[0]!.alternatives).toHaveLength(1);
        const {config} = resolveSchemaChoices(schema, target.labels, {criterion: fields[0]!.alternatives[0]!.labels});
        expect(config.criterion).toBeDefined();
        observed.add(config.criterion!);
        const decision = planCompatibility({
            identity: {targetId: target.id, generatorId: spec.generatorId, viewId: view.viewId},
            targetLabels: target.labels, generatorLabels: spec.generalLabels, viewLabels: view.generalLabels,
            generatorRules: spec.compatibility, viewRules: view.compatibility, fields
        });
        if (!decision.supported) throw new Error(`Could not match ${target.id}.`);
        const draw = generatePlannedDraw({generator: new TriangleDeterminationGeometryGenerator(), viewSchema: TriangleDeterminationClassificationViewSchema,
            plan: decision.plan, sampleKey: `${target.id}#${spec.generatorId}#${view.viewId}#train#question#inst:0`, seed: 163, attempt: 1});
        expect(isConstrainedTriangleClassificationProblem(draw.stub?.data)).toBe(true);
        expect(draw.stub?.data).toMatchObject({criterion: config.criterion});
        expect(assessLabelDependencyCoverage({kind: 'sample', generatorId: spec.generatorId, viewId: view.viewId,
            labels: draw.labels, resolvedAreas: draw.resolvedAreas}).failures).toEqual([]);
    }
    expect(observed).toEqual(new Set(['sss', 'aaa', 'sas', 'asa', 'aas', 'ssa']));
});
