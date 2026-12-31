import {expect, it} from 'vitest';
import {ShapeModelDissectionGenerator} from '../../generators/shape/shape-model-dissection/generator.ts';
import {setSeed} from '../../lib/random.ts';
import type {ShapeModelDissectionProblem} from '../shape-model-dissection.ts';
import {isShapeModelDissectionProblem} from './shape-model-dissection.ts';

function example<T extends ShapeModelDissectionProblem['model']>(model: T): Extract<ShapeModelDissectionProblem, {model: T}> {
    setSeed(12);
    return new ShapeModelDissectionGenerator().generate({model}).data as Extract<ShapeModelDissectionProblem, {model: T}>;
}

const tiles = example('tiles');
const cubes = example('cubes');
const box = example('boundary');

it.each([tiles, cubes, box])('validates complete $model geometry and its contact witness', problem => {
    expect(isShapeModelDissectionProblem(problem)).toBe(true);
});

it.each([
    null, {}, {...tiles, kind: 'different'}, {...tiles, model: 'unknown'}, {...tiles, contact: null},
    {...tiles, tiles: []}, {...tiles, tiles: [[0, 0, 0], ...tiles.tiles.slice(1)]},
    {...tiles, boundary: [[999, 999], ...tiles.boundary.slice(1)]},
    {...tiles, contact: {...tiles.contact, tileIndices: [0, 0]}},
    {...tiles, contact: {...tiles.contact, tileIndices: [-1, 0]}},
    {...tiles, contact: {...tiles.contact, tileIndices: [0, 6]}},
    {...tiles, contact: {...tiles.contact, edge: [[0, 0], [0, 0]]}},
    {...cubes, side: 5}, {...cubes, occupiedCells: []}, {...cubes, occupiedCells: [...cubes.occupiedCells].reverse()},
    {...cubes, contact: {...cubes.contact, cells: [cubes.contact.cells[0], cubes.contact.cells[0]]}},
    {...cubes, contact: {...cubes.contact, cells: [{column: -1, row: 0, layer: 0}, cubes.contact.cells[1]]}},
    {...cubes, contact: {...cubes.contact, axis: 'diagonal'}},
    {...box, bounds: {...box.bounds, columns: 1}}, {...box, polyhedron: null},
    {...box, faceContact: box.polyhedron.net.hinges[0]},
    {...box, faceContact: {...box.faceContact, incidences: [box.faceContact.incidences[0], box.faceContact.incidences[0]]}},
    {...box, stickJoint: {...box.stickJoint, vertexId: 'missing'}},
    {...box, stickJoint: {...box.stickJoint, edgeIds: [box.stickJoint.edgeIds[0], box.stickJoint.edgeIds[0], box.stickJoint.edgeIds[2]]}}
])('rejects invalid arranged parts or contact evidence %#', value => {
    expect(isShapeModelDissectionProblem(value)).toBe(false);
});
