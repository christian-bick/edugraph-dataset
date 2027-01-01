import {Area} from 'edugraph-ts';
import {validateConfigFields} from '../../../lib/errors.ts';
import {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {GeometryPrimitiveKind, GeometryPrimitivesProblem} from '../../../types/problems.ts';
import {pick} from '../../ratio/helpers.ts';
import {isLinePositionProfile, positionProblem} from './line-positions.ts';
import {
    GeometryPrimitivesGeneratorConfig,
    GeometryPrimitivesGeneratorSchema
} from './spec.ts';

type PrimitiveLabel = GeometryPrimitivesGeneratorConfig['primitive'];

const PRIMITIVE_KINDS = new Map<PrimitiveLabel, GeometryPrimitiveKind>([
    [Area.Point, 'point'],
    [Area.Line, 'line'],
    [Area.LineSegment, 'line-segment'],
    [Area.Ray, 'ray'],
    [Area.RightAngle, 'right-angle'],
    [Area.AcuteAngle, 'acute-angle'],
    [Area.ObtuseAngle, 'obtuse-angle'],
    [Area.PerpendicularityRelation, 'perpendicular-lines'],
    [Area.ParallelismRelation, 'parallel-lines']
]);

export class GeometryPrimitivesGenerator implements ProblemGenerator<
    GeometryPrimitivesProblem,
    GeometryPrimitivesGeneratorConfig
> {
    type: AbstractProblem['type'] = 'shape';
    schema = GeometryPrimitivesGeneratorSchema;

    generate(config: GeometryPrimitivesGeneratorConfig): ProblemStub<GeometryPrimitivesProblem> | null {
        validateConfigFields('geometry-primitives', config, ['primitive']);
        if (isLinePositionProfile(config.primitive)) {
            return {data: positionProblem(config.primitive, pick([['ℓ', 'm'], ['p', 'q'], ['g', 'h']] as const))};
        }
        const primitiveKind = PRIMITIVE_KINDS.get(config.primitive);
        if (primitiveKind) return {data: {primitiveKind}};
        const [first, point, second] = pick([['A', 'O', 'B'], ['C', 'M', 'D'], ['X', 'V', 'Y']] as const);
        const [line1, line2] = pick([['ℓ', 'm'], ['p', 'q'], ['g', 'h']] as const);
        switch (config.primitive) {
            case 'angle-rays': return {data: {primitiveKind: pick(['acute-angle', 'right-angle', 'obtuse-angle'] as const),
                definition: {kind: 'angle', vertex: point, first, second, radius: pick([2, 3, 5])}}};
            case 'circle-locus': return {data: {primitiveKind: 'circle',
                definition: {kind: 'circle', center: point, point: first, radius: pick([2, 3, 4, 5, 6])}}};
            case 'perpendicular-incidence': return {data: {primitiveKind: 'perpendicular-lines',
                definition: {kind: 'perpendicular', first: line1, second: line2, intersection: point}}};
            case 'coplanar-lines': return {data: {primitiveKind: 'parallel-lines',
                definition: {kind: 'parallel', first: line1, second: line2, plane: pick(['Π', 'Σ', 'Ω'])}}};
            case 'segment-endpoints': return {data: {primitiveKind: 'line-segment',
                definition: {kind: 'segment', first, second, point}}};
            default: return null;
        }
    }
}
