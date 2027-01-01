import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AffineObjectPairProblem, AffineLinePair, AffineLinePlanePair, AffinePlanePair} from '../../../types/affine-object-pairs.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {type SpatialLine, type SpatialPlane, spatialAdd, spatialCross, spatialDot, spatialScale, spatialSubtract} from '../../../types/spatial-affine-objects.ts';
import type {SpatialTriple} from '../../../types/spatial-vector-configurations.ts';
import {type AffineObjectPairsGeneratorConfig, AffineObjectPairsGeneratorSchema} from './spec.ts';

const id = 'affine-object-pairs';
const integer = (low: number, high: number) => low + Math.floor(random() * (high - low + 1));
const nonzero = () => (random() < 0.5 ? -1 : 1) * integer(1, 3);
const lineAt = (point: SpatialTriple, direction: SpatialTriple, parameter: number): SpatialLine => ({kind: 'line', base: spatialSubtract(point, spatialScale(direction, parameter)), direction});
const planeAt = (point: SpatialTriple, normal: SpatialTriple): SpatialPlane => ({kind: 'plane', normal, constant: spatialDot(point, normal)});

function linePair(common: SpatialTriple, u: SpatialTriple, v: SpatialTriple, dimension: 2 | 3, relation: AffineLinePair['relation']): AffineLinePair {
    const t = nonzero(), s = nonzero();
    const first = lineAt(common, u, t);
    const proportional = relation === 'equal' || relation === 'parallel';
    const otherDirection = proportional ? spatialScale(u, nonzero()) : v;
    const offset: SpatialTriple = relation === 'parallel' ? [u[1], -u[0], 0] : relation === 'skew' ? spatialCross(u, v) : [0, 0, 0];
    const second = lineAt(spatialAdd(common, spatialScale(offset, nonzero())), otherDirection, s);
    return {kind: 'lines', dimension, first, second, relation,
        ...(relation === 'intersect' ? {common, parameters: [t, s] as const} : {})};
}

function linePlanePair(common: SpatialTriple, u: SpatialTriple, v: SpatialTriple, relation: AffineLinePlanePair['relation']): AffineLinePlanePair {
    const parameter = nonzero();
    const normal: SpatialTriple = [u[1], -u[0], 0];
    const plane = planeAt(common, normal);
    const point = relation === 'parallel' ? spatialAdd(common, spatialScale(normal, nonzero())) : common;
    const line = lineAt(point, relation === 'intersect' ? v : u, parameter);
    return {kind: 'line-and-plane', line, plane, relation, ...(relation === 'intersect' ? {common, parameter} : {})};
}

function planePair(point: SpatialTriple, u: SpatialTriple, v: SpatialTriple, relation: AffinePlanePair['relation']): AffinePlanePair {
    const first = planeAt(point, u);
    const anchor = relation === 'parallel' ? spatialAdd(point, spatialScale(u, nonzero())) : point;
    const second = planeAt(anchor, relation === 'intersect' ? v : spatialScale(u, nonzero()));
    return {kind: 'planes', first, second, relation,
        ...(relation === 'intersect' ? {common: {kind: 'line' as const, base: point, direction: spatialCross(u, v)}} : {})};
}

export class AffineObjectPairsGenerator implements ProblemGenerator<AffineObjectPairProblem, AffineObjectPairsGeneratorConfig> {
    type = 'shape' as const;
    schema = AffineObjectPairsGeneratorSchema;

    generate(config: AffineObjectPairsGeneratorConfig): ProblemStub<AffineObjectPairProblem> {
        validateConfigFields(id, config, ['profile']);
        const {profile} = config;
        if (!profile) throw new GeneratorValidationError(id, 'Choose the objects and their relative position.');
        const dimension = profile.startsWith('line2') ? 2 : 3;
        const a: SpatialTriple = [integer(-4, 4), integer(-4, 4), dimension === 3 ? integer(-4, 4) : 0];
        const u: SpatialTriple = [integer(1, 3), nonzero(), dimension === 3 ? integer(-2, 2) : 0];
        const v: SpatialTriple = [0, nonzero(), dimension === 3 ? integer(-3, 3) : 0];
        if (profile.startsWith('line2-') || profile.startsWith('line3-')) {
            const relation = profile.endsWith('-equal') ? 'equal' : profile.endsWith('-parallel') ? 'parallel' : profile.endsWith('-skew') ? 'skew' : 'intersect';
            return {data: linePair(a, u, v, dimension, relation)};
        }
        if (profile.startsWith('line-plane-')) {
            const relation = profile.endsWith('-contained') ? 'contained' : profile.endsWith('-parallel') ? 'parallel' : 'intersect';
            return {data: linePlanePair(a, u, v, relation)};
        }
        const relation = profile.endsWith('-equal') ? 'equal' : profile.endsWith('-parallel') ? 'parallel' : 'intersect';
        return {data: planePair(a, u, v, relation)};
    }
}
