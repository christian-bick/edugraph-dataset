import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {GeometricSceneFeaturesGeneratorSchema, spec as scenes} from '../../../generators/geometry/geometric-scene-features/spec.ts';
import {SpatialDistanceConfigurationsGeneratorSchema, spec as distances} from '../../../generators/geometry/spatial-distance-configurations/spec.ts';
import {SpatialVectorConfigurationsGeneratorSchema, spec as vectors} from '../../../generators/geometry/spatial-vector-configurations/spec.ts';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {spec as naming} from './geometry-scene-naming/spec.ts';
import {spec as relations} from './geometry-scene-relations/spec.ts';
import {spec as dotProduct} from './interpret-dot-product/spec.ts';
import {spec as separation} from './shortest-separation-justify/spec.ts';

const lineDistance = [Area.LineParametrization, Area.CoordinateDistance, Area.OrthogonalProjection];
const dot = [Area.DotProduct, Area.VectorMagnitude];

it.each([
    [scenes, GeometricSceneFeaturesGeneratorSchema, naming, [Area.RectangularPrism], [Area.PerpendicularityRelation]],
    [scenes, GeometricSceneFeaturesGeneratorSchema, relations, [Area.IntersectionRelation], [Area.Line]],
    [distances, SpatialDistanceConfigurationsGeneratorSchema, separation,
        [Area.ParallelismRelation, ...lineDistance], [Area.Point, ...lineDistance]],
    [vectors, SpatialVectorConfigurationsGeneratorSchema, dotProduct,
        [Area.AcuteAngle, ...dot], [Area.AngleCalculation, ...dot]]
] as const)('limits %s payloads to the variants rendered by %s', (generator, schema, view, accepted, rejected) => {
    function plan(labels: readonly string[], viewRules = view.compatibility) {
        const targetLabels = [...generator.generalLabels, ...view.generalLabels, ...labels];
        return planCompatibility({
            identity: {targetId: 'geometry-render-contract', generatorId: generator.generatorId, viewId: view.viewId},
            targetLabels, generatorLabels: generator.generalLabels, viewLabels: view.generalLabels,
            fields: normalizeSchemaChoices(schema, targetLabels, 'generator'), viewRules
        });
    }
    expect(plan(accepted).supported).toBe(true);
    expect(plan(rejected, view.compatibility?.slice(0, 1)).supported).toBe(true);
    expect(plan(rejected)).toMatchObject({supported: false, reason: 'incompatible-rules'});
});
