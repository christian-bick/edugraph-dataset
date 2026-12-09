import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/highschool-g-gpe.ts';
import {CoordinateSegmentDivisionViewSchema as viewSchema, spec as view} from '../../../visuals/views/coordinate/coordinate-segment-division/spec.ts';
import {DirectedSegmentRatiosGeneratorSchema as schema, spec} from './spec.ts';

it('routes the directed division action and leaves unrelated coordinate-distance targets separate', () => {
    const generator = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema, spec};
    const leaf = {viewId: view.viewId, generalLabels: view.generalLabels, schema: viewSchema, spec: view};
    const rows = [...activeTargets, ...implementationTodos].filter(t => t.id.startsWith('G-GPE.B.6-'));
    expect(rows).toHaveLength(1);
    expect(planModelCompatibility(rows[0]!, generator, leaf).supported).toBe(true);
    expect(spec.generalLabels).toEqual([Area.LineSegment, Area.OrderedCoordinatePair, Area.ProportionalScaling,
        Scope.ProportionalShares, Scope.CartesianCoordinateSystem]);
    expect(view.generalLabels).toEqual([Ability.ProcedureExecution]);
    expect(planModelCompatibility({id: 'point-distance', labels: [Area.CoordinateDistance, Scope.CartesianCoordinateSystem,
        Ability.ProcedureExecution]}, generator, leaf).supported).toBe(false);
});
