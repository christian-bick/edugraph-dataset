import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {type PlaneModelTriangle, triangleLatticeCenter, triangleLatticeNeighbors} from '../../../types/plane-model-parts.ts';
import type {ShapeModelDissectionProblem, UnitCubeCell} from '../../../types/problems.ts';
import {affineScalar} from '../../algebra/algebra-affine-helpers.ts';
import {makePolyhedralNetCatalogInput} from '../polyhedral-net-catalog.ts';
import {buildPolyhedralNetProblem} from '../polyhedral-net-helpers.ts';
import {type ShapeModelDissectionGeneratorConfig, ShapeModelDissectionGeneratorSchema, spec} from './spec.ts';

const generatorId = 'shape-model-dissection';
const kind = 'shape-model-dissection' as const;

function choose<T>(values: readonly T[]): T {
    return values[Math.floor(random() * values.length)]!;
}

function tiledModel(): ShapeModelDissectionProblem {
    const count = choose([2, 3, 6]);
    const start = Math.floor(random() * triangleLatticeNeighbors.length);
    const rim = Array.from({length: count + 1}, (_, index) => triangleLatticeNeighbors[(start + index) % 6]!);
    const boundary = count === 6 ? rim.slice(0, -1) : [triangleLatticeCenter, ...rim];
    const tiles = rim.slice(0, -1).map((point, index): PlaneModelTriangle =>
        [triangleLatticeCenter, point, rim[index + 1]!]);
    const index = Math.floor(random() * (count - 1));
    return {kind, model: 'tiles', boundary, tiles,
        contact: {tileIndices: [index, index + 1], edge: [triangleLatticeCenter, rim[index + 1]!]}};
}

function cubicalModel(): ShapeModelDissectionProblem {
    const side = choose([2, 3] as const);
    const occupiedCells: UnitCubeCell[] = Array.from({length: side ** 3}, (_, index) => ({
        column: index % side, row: Math.floor(index / side) % side, layer: Math.floor(index / side ** 2)
    }));
    const axis = choose(['column', 'row', 'layer'] as const);
    const visibleFace = axis === 'row' ? 'column' : 'row';
    const candidates = occupiedCells.filter(cell => cell[axis] < side - 1 && cell[visibleFace] === side - 1);
    const first = choose(candidates);
    const second = {...first, [axis]: first[axis] + 1};
    return {kind, model: 'cubes', side, occupiedCells, contact: {cells: [first, second], axis}};
}

function boundaryModel(): ShapeModelDissectionProblem {
    const scale = choose([1, 2, 3]);
    const bounds = {columns: 2 * scale, rows: 3 * scale, layers: 4 * scale};
    const polyhedron = buildPolyhedralNetProblem(makePolyhedralNetCatalogInput({
        shape: 'box', scale: affineScalar(BigInt(scale), 1n), lengthUnit: 'centimeters', mathematicalRelation: 'boundary-incidence'
    }));
    const visibleFaces = ['right', 'back', 'top'];
    const faceContact = choose(polyhedron.net.cutSeams.filter(seam =>
        seam.incidences.every(({faceId}) => visibleFaces.includes(faceId))));
    const vertexId = choose(['C', 'F', 'G', 'H']);
    const edges = polyhedron.solid.edges.filter(edge => edge.vertexIds.includes(vertexId));
    const [first, second, third] = edges;
    if (!faceContact || !first || !second || !third) {
        throw new GeneratorValidationError(generatorId, 'Expected visible face and stick contacts in the box model.');
    }
    return {kind, model: 'boundary', bounds, polyhedron, faceContact,
        stickJoint: {vertexId, edgeIds: [first.edgeId, second.edgeId, third.edgeId]}};
}

export class ShapeModelDissectionGenerator implements ProblemGenerator<ShapeModelDissectionProblem, ShapeModelDissectionGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'shape';
    readonly schema = ShapeModelDissectionGeneratorSchema;
    readonly spec = spec;

    generate(config: ShapeModelDissectionGeneratorConfig): ProblemStub<ShapeModelDissectionProblem> {
        validateConfigFields(generatorId, config, ['model']);
        switch (config.model) {
            case 'tiles': return {data: tiledModel()};
            case 'cubes': return {data: cubicalModel()};
            case 'boundary': return {data: boundaryModel()};
            default: throw new GeneratorValidationError(generatorId, 'Expected tiles, cubes or a box boundary.');
        }
    }
}
