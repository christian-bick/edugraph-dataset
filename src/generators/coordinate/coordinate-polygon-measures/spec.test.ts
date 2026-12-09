import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {extractConfig, findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/highschool-g-gpe.ts';
import {CoordinatePolygonMeasurementViewSchema as viewSchema, spec as view} from '../../../visuals/views/coordinate/coordinate-polygon-measurement/spec.ts';
import {CoordinatePolygonMeasuresGeneratorSchema as schema, spec} from './spec.ts';

it('selects only the requested boundary or region measure and keeps Grade 6 side length separate', () => {
    const generator = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema, spec};
    const leaf = {viewId: view.viewId, generalLabels: view.generalLabels, schema: viewSchema, spec: view};
    const rows = [...activeTargets, ...implementationTodos].filter(t => t.id.startsWith('G-GPE.B.7-'));
    expect(rows).toHaveLength(3);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    for (const row of rows) {
        expect(planModelCompatibility(row, generator, leaf).supported).toBe(true);
        const measure = row.labels.includes(Area.PerimeterCalculation) ? 'perimeter'
            : row.labels.includes(Area.Rectangle) ? 'rectangle-area' : 'triangle-area';
        expect(extractConfig(schema, row.labels).config.measure).toBe(measure);
    }
    expect(view.generalLabels).toEqual([Scope.CartesianCoordinateSystem, Ability.ProcedureExecution]);
    expect(planModelCompatibility({id: 'aligned-side', labels: [Area.Polygon, Area.CoordinateDistance,
        Scope.CartesianCoordinateSystem, Ability.ProcedureExecution]}, generator, leaf).supported).toBe(false);
});
