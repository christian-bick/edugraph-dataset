import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AffineGeometricEquationProblem} from '../../../types/affine-geometric-objects.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {spatialAdd, spatialCross, spatialDot} from '../../../types/spatial-affine-objects.ts';
import type {SpatialTriple} from '../../../types/spatial-vector-configurations.ts';
import {type AffineGeometricObjectsGeneratorConfig, AffineGeometricObjectsGeneratorSchema} from './spec.ts';

const id = 'affine-geometric-objects';
const integer = (low: number, high: number) => low + Math.floor(random() * (high - low + 1));

export class AffineGeometricObjectsGenerator implements ProblemGenerator<AffineGeometricEquationProblem, AffineGeometricObjectsGeneratorConfig> {
    type = 'shape' as const;
    schema = AffineGeometricObjectsGeneratorSchema;

    generate(config: AffineGeometricObjectsGeneratorConfig): ProblemStub<AffineGeometricEquationProblem> {
        validateConfigFields(id, config, ['profile']);
        const {profile} = config;
        const planar = profile === 'line-2d';
        const base: SpatialTriple = [integer(-4, 4), integer(-4, 4), planar ? 0 : integer(-4, 4)];
        const direction: SpatialTriple = [integer(1, 3), integer(-3, 3), planar ? 0 : integer(-3, 3)];
        const other = spatialAdd(base, direction);
        if (profile === 'line-2d' || profile === 'line-3d') return {data: {profile: 'line', dimension: planar ? 2 : 3, base, other, direction}};
        if (profile !== 'plane-parametric' && profile !== 'plane-normal') throw new GeneratorValidationError(id, 'Choose the spatial equation form.');
        const second: SpatialTriple = [0, integer(1, 3), integer(-3, 3)];
        const normal = spatialCross(direction, second);
        return {data: {profile, base, points: [other, spatialAdd(base, second)], directions: [direction, second],
            normal, constant: spatialDot(normal, base)}};
    }
}
