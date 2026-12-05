import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-07.ts';
import {isComparativeSamplesProblem} from '../../../types/problem-guards/comparative-samples.ts';
import {spec as inference, ComparativePopulationInferenceViewSchema} from '../../../visuals/views/statistics/comparative-population-inference/spec.ts';
import {spec as overlap, DistributionOverlapViewSchema} from '../../../visuals/views/statistics/distribution-overlap/spec.ts';
import {ComparativeSamplesGenerator} from './generator.ts';
import {spec, ComparativeSamplesGeneratorSchema as schema} from './spec.ts';

const prefixes = ['7.SP.B.3-assess-distribution-overlap', '7.SP.B.4-infer-population-difference'];
const targets = [...activeTargets, ...implementationTodos].filter(target => prefixes.includes(target.id.split('~')[0]));
const views = [[overlap, DistributionOverlapViewSchema], [inference, ComparativePopulationInferenceViewSchema]] as const;

it('resolves all four Grade 7 permutations to the approved view and preserves label ownership', () => {
    expect(targets).toHaveLength(4);
    expect(schema.comparison[2]).toHaveLength(4);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    for (const target of targets) {
        const targetIsOverlap = target.id.startsWith(prefixes[0]);
        const statistics = target.labels.includes(Area.ArithmeticMean) ? 'mean-mad' : 'median-iqr';
        const profile = targetIsOverlap ? 'spread-scaled-overlap' : 'independent-population-samples';
        for (const [view, viewSchema] of views) {
            const result = planCompatibility({
                identity: {targetId: target.id, generatorId: spec.generatorId, viewId: view.viewId},
                targetLabels: target.labels, generatorLabels: spec.generalLabels, viewLabels: view.generalLabels,
                generatorRules: spec.compatibility, viewRules: view.compatibility,
                fields: normalizeSchemaChoices(schema, target.labels, 'generator')
            });
            expect(result.supported).toBe(view.viewId === (targetIsOverlap ? overlap.viewId : inference.viewId));
            if (!result.supported) continue;
            const draw = generatePlannedDraw({generator: new ComparativeSamplesGenerator(), viewSchema, plan: result.plan,
                sampleKey: `${target.id}#${spec.generatorId}#${view.viewId}#train#question#inst:0`, seed: 136, attempt: 1});
            expect(isComparativeSamplesProblem(draw.stub?.data)).toBe(true);
            expect(draw.stub?.data).toMatchObject({profile, statistics});
            expect(new Set(draw.labels)).toEqual(new Set(target.labels));
            expect(assessLabelDependencyCoverage({kind: 'sample', generatorId: spec.generatorId, viewId: view.viewId,
                labels: draw.labels, resolvedAreas: draw.resolvedAreas}).failures).toEqual([]);
        }
    }
});
