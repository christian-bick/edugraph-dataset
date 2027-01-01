import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {type SpatialDistanceProblem, type SpatialLine, type SpatialPlane, type SpatialObject, type SpatialWitness,
    spatialAdd, spatialCross, spatialDot, spatialScale, spatialSubtract} from '../../../types/spatial-affine-objects.ts';
import type {SpatialTriple} from '../../../types/spatial-vector-configurations.ts';
import {type SpatialDistanceConfigurationsGeneratorConfig, SpatialDistanceConfigurationsGeneratorSchema} from './spec.ts';

const id = 'spatial-distance-configurations';
const integer = (low: number, high: number) => low + Math.floor(random() * (high - low + 1));
const nonzero = () => (random() < 0.5 ? -1 : 1) * integer(1, 3);
const lineAt = (point: SpatialTriple, direction: SpatialTriple, parameter: number): SpatialLine => ({
    kind: 'line', base: spatialSubtract(point, spatialScale(direction, parameter)), direction
});
const planeAt = (point: SpatialTriple, normal: SpatialTriple): SpatialPlane => ({kind: 'plane', normal, constant: spatialDot(point, normal)});

export class SpatialDistanceConfigurationsGenerator implements ProblemGenerator<SpatialDistanceProblem, SpatialDistanceConfigurationsGeneratorConfig> {
    type = 'shape' as const;
    schema = SpatialDistanceConfigurationsGeneratorSchema;

    generate(config: SpatialDistanceConfigurationsGeneratorConfig): ProblemStub<SpatialDistanceProblem> {
        validateConfigFields(id, config, ['profile']);
        const {profile} = config;
        if (!profile) throw new GeneratorValidationError(id, 'Choose the spatial objects and their relation.');
        const foot = [integer(-4, 4), integer(-4, 4), integer(-4, 4)] as const;
        const m = nonzero(), n = nonzero(), k = nonzero();
        const u: SpatialTriple = [1, m, n], v: SpatialTriple = [0, 1, k];
        const normal: SpatialTriple = [m, -1, 0];
        const t = nonzero(), s = nonzero();
        if (profile === 'point-line' || profile === 'point-plane') {
            const separation = spatialScale(normal, integer(-3, 3));
            const object = profile === 'point-line' ? lineAt(foot, u, t) : planeAt(foot, normal);
            return {data: {kind: 'point-distance', point: spatialAdd(foot, separation), object,
                foot: {point: foot, ...(object.kind === 'line' ? {parameter: t} : {})}, separation,
                squaredDistance: spatialDot(separation, separation)}};
        }

        const relation = profile.endsWith('-parallel') ? 'parallel' : profile === 'line-line-skew' ? 'skew' : 'intersect';
        const isFirstPlane = profile.startsWith('plane-');
        const isSecondPlane = profile.includes('-plane-');
        const offsetDirection = relation === 'skew' ? spatialCross(u, v) : normal;
        const separation = spatialScale(offsetDirection, relation === 'intersect' ? 0 : nonzero());
        const otherFoot = spatialAdd(foot, separation);
        const first: SpatialObject = isFirstPlane ? planeAt(foot, normal) : lineAt(foot, relation === 'intersect' && isSecondPlane ? v : u, t);
        const second: SpatialObject = isSecondPlane ? planeAt(otherFoot, isFirstPlane && relation === 'intersect' ? u : normal)
            : lineAt(otherFoot, relation === 'parallel' ? spatialScale(u, 2) : v, s);
        const asWitness = (object: SpatialObject, point: SpatialTriple, parameter: number): SpatialWitness =>
            ({point, ...(object.kind === 'line' ? {parameter} : {})});
        return {data: {kind: 'object-distance', first, second, relation, feet: [asWitness(first, foot, t), asWitness(second, otherFoot, s)],
            separation, squaredDistance: spatialDot(separation, separation)}};
    }
}
