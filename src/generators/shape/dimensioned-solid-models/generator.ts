import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {DimensionedSolidModelProblem} from '../../../types/dimensioned-solid-model.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {dimensionedSolidEdges} from '../../../types/problem-guards/dimensioned-solid-model.ts';
import type {NetScalar} from '../../../types/problems.ts';
import {addAffineScalars, affineScalar, multiplyAffineScalars} from '../../algebra/algebra-affine-helpers.ts';
import {makePolyhedralNetCatalogInput, type PolyhedralNetCatalogShape} from '../polyhedral-net-catalog.ts';
import {DimensionedSolidModelsGeneratorSchema, type DimensionedSolidModelsGeneratorConfig as Config} from './spec.ts';

const id = 'dimensioned-solid-models';
const pick = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;
const q = (numerator: number, denominator = 1) => affineScalar(BigInt(numerator), BigInt(denominator));
const stretch = (value: NetScalar, extent: number, originalExtent: number, shift = 0) =>
    multiplyAffineScalars(addAffineScalars(value, q(shift)), q(extent, originalExtent));

const templates = {
    box: {width: 2, depth: 3, rise: 4, shift: 0},
    'triangular-prism': {width: 3, depth: 4, rise: 2, shift: 0},
    'triangular-pyramid': {width: 3, depth: 4, rise: 1, shift: 0},
    'square-pyramid': {width: 6, depth: 6, rise: 4, shift: 3}
} as const satisfies Partial<Record<PolyhedralNetCatalogShape, {width: number; depth: number; rise: number; shift: number}>>;

export class DimensionedSolidModelsGenerator implements ProblemGenerator<DimensionedSolidModelProblem, Config> {
    type: AbstractProblem['type'] = 'shape';
    schema = DimensionedSolidModelsGeneratorSchema;

    generate(config: Config): ProblemStub<DimensionedSolidModelProblem> {
        validateConfigFields(id, config, ['family']);
        if (config.family !== 'prism' && config.family !== 'pyramid') {
            throw new GeneratorValidationError(id, 'Choose a prism or a pyramid.');
        }
        const prism = config.family === 'prism';
        const triangular = pick([true, false]);
        const shape = prism ? triangular ? 'triangular-prism' : 'box' : triangular ? 'triangular-pyramid' : 'square-pyramid';
        const original = templates[shape];
        const width = pick([4, 5, 6, 7, 8]);
        const depth = width + pick([-1, 1, 2]);
        const height = pick([3, 4, 5, 6, 7, 8]);
        const source = makePolyhedralNetCatalogInput({shape, scale: q(1), lengthUnit: 'centimeters', mathematicalRelation: 'boundary-incidence'});
        const [first, ...others] = source.solid.vertices;
        const scaled = ({vertexId, point}: typeof first) => ({vertexId, point: {
            x: stretch(point.x, width, original.width, original.shift),
            y: stretch(point.y, depth, original.depth, original.shift),
            z: stretch(point.z, height, original.rise)
        }});
        const geometry = {vertices: [scaled(first), ...others.map(scaled)] as const, faces: source.solid.faces};
        const model = {
            kind: 'dimensioned-solid-model', solidKind: source.solidKind, unit: 'centimeters',
            solid: {...geometry, edges: dimensionedSolidEdges(source.solidKind, geometry)}
        } as const;
        const rise = q(height);
        return {data: prism
            ? {...model, baseFaceIds: ['bottom', 'top'], elevation: {kind: 'parallel-base', rise}}
            : {...model, baseFaceIds: ['base'], elevation: {kind: 'apex', vertexId: triangular ? 'D' : 'S', rise}}};
    }
}
