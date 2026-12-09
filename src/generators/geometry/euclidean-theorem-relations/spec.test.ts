import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {extractConfig, findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/highschool-g-co.ts';
import {EuclideanTheoremProofViewSchema as viewSchema, spec as view} from '../../../visuals/views/geometry/euclidean-theorem-proof/spec.ts';
import {EuclideanTheoremRelationsGeneratorSchema as schema, spec} from './spec.ts';

it('routes nine distinct proof obligations and preserves separate angle and side conclusions', () => {
    const generator = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema, spec};
    const leaf = {viewId: view.viewId, generalLabels: view.generalLabels, schema: viewSchema, spec: view};
    const reaches = [...activeTargets, ...implementationTodos].filter(t => planModelCompatibility(t, generator, leaf).supported);
    expect(reaches).toHaveLength(9);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    expect(reaches.map(t => extractConfig(schema, t.labels).config.theorem).sort()).toEqual(
        ['bisector-locus', 'diagonal-bisection', 'isosceles-base-angles', 'median-concurrency', 'opposite-angles', 'opposite-sides',
            'rectangle-diagonals', 'triangle-midsegment', 'vertical-angles']);
    expect(view.generalLabels).toEqual([Scope.DirectProof, Ability.DeductiveReasoning, Ability.TextualArticulation]);
    expect(extractConfig(schema, [Area.ParallelogramOppositeSidesAndAngles, Area.Angle]).config.theorem).toBe('opposite-angles');
    expect(extractConfig(schema, [Area.ParallelogramOppositeSidesAndAngles, Area.LineSegment]).config.theorem).toBe('opposite-sides');
    expect(planModelCompatibility({id: 'unspecified-pair', labels: [Area.ParallelogramOppositeSidesAndAngles,
        ...view.generalLabels]}, generator, leaf).supported).toBe(false);
    expect(planModelCompatibility({id: 'construct', labels: [Area.PerpendicularBisectorTheorem, Ability.VisualArticulation,
        Ability.ProcedureExecution]}, generator, leaf).supported).toBe(false);
});
