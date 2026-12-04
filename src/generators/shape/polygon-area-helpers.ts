import {isRecord as record, isTrimmedNonemptyString as text} from '../../types/problem-guards/values.ts';
import type {PolygonAreaSegment, AlgebraicScalar, AlgebraicNotation, PolygonAreaIsometry,
    PolygonAreaPoint, PolygonAreaBoundary, AlgebraicUnit, PolygonAreaContext, PolygonAreaSum,
    ExactCoefficientArithmetic, PolygonAreaDissectionProblem, PolygonAreaAssembly} from '../../types/problems.ts';
import {type PolygonAreaTriangleRoles, require, units, readPoints, boundary, dense, cellRoles, unique,
    register, point, placementCount, equalSets, measures, cell, placement, q, measureAt,
    isPolygonAreaDissectionProblem} from '../../types/problem-guards/polygon-area.ts';
import {affineCoefficientArithmetic} from '../algebra/algebra-affine-helpers.ts';
import {projectPolygonAreaHeight, isPolygonAreaIsometry, transformPolygonAreaPoint,
    buildPolygonAreaShapeFacts, buildPolygonAreaCuts} from './polygon-area-geometry-helpers.ts';
import {withAlgebraValidation} from '../algebra/algebra-validation.ts';
import {GeneratorValidationError} from '../../lib/errors.ts';

export type PolygonAreaLengthInput = Readonly<{measureId: string; segment: PolygonAreaSegment}> & (
    | Readonly<{kind: 'measured-length'; value: AlgebraicScalar; notation: AlgebraicNotation}>
    | Readonly<{kind: 'sum-or-difference'; operation: 'addition' | 'subtraction'; firstMeasureId: string;
        secondMeasureId: string; notation?: AlgebraicNotation}>
    | Readonly<{kind: 'scaled-length'; sourceMeasureId: string; factor: AlgebraicScalar; notation?: AlgebraicNotation}>
);
export type PolygonAreaTriangleInput = PolygonAreaTriangleRoles;
export type PolygonAreaPlacementInput = Readonly<{placementId: string; sourceCellId: string; copyIndex: number;
    transform: PolygonAreaIsometry; pointMap: readonly Readonly<{sourceId: string; targetId: string}>[]}>;
export type PolygonAreaBuildInput = Readonly<{
    source: Readonly<{regionId: string; points: readonly [PolygonAreaPoint, ...PolygonAreaPoint[]];
        boundary: PolygonAreaBoundary; cells: readonly [PolygonAreaTriangleInput, PolygonAreaTriangleInput, ...PolygonAreaTriangleInput[]]}>;
    units: Readonly<{length: AlgebraicUnit; area: AlgebraicUnit}>;
    measures: readonly [PolygonAreaLengthInput, ...PolygonAreaLengthInput[]];
    assembly: Readonly<{copyCount: number; targetBoundary: PolygonAreaBoundary;
        placements: readonly [PolygonAreaPlacementInput, PolygonAreaPlacementInput, ...PolygonAreaPlacementInput[]];
        areaDerivation: Readonly<{kind: 'rectangle-product'; firstMeasureId: string; secondMeasureId: string}>
            | Readonly<{kind: 'triangle-area-sum'}>}>;
    context: PolygonAreaContext;
}>;
const oneOrMore = <T>(rows: readonly T[]): readonly [T, ...T[]] => {
    const [first, ...rest] = rows; require(first !== undefined, 'A nonempty mathematical list is required.'); return [first, ...rest];
};
const twoOrMore = <T>(rows: readonly T[]): readonly [T, T, ...T[]] => {
    const [first, second, ...rest] = rows; require(first !== undefined && second !== undefined, 'At least two triangles are required.'); return [first, second, ...rest];
};
function makeSum(areas: Map<string, AlgebraicScalar>): PolygonAreaSum {
    const pieceIds = oneOrMore([...areas.keys()]), additions: ExactCoefficientArithmetic[] = [];
    let total = areas.get(pieceIds[0])!;
    for (const id of pieceIds.slice(1)) {const step = affineCoefficientArithmetic('addition', total, areas.get(id)!); additions.push(step); total = step.result;}
    return {pieceIds, additions, total};
}

const buildDissection = withAlgebraValidation('polygon-area-dissection', (input: PolygonAreaBuildInput): PolygonAreaDissectionProblem => {
    require(record(input) && record(input.source) && record(input.assembly) && text(input.source.regionId)); units(input.units);
    const points = readPoints(input.source.points), sourceBoundary = boundary(input.source.boundary, points);
    require(dense(input.source.cells, 2));
    const roles = input.source.cells.map(entry => cellRoles(entry, points)); require(unique(roles.map(entry => entry.cellId)));
    for (const entry of roles) register(points, entry.height.footId,
        projectPolygonAreaHeight(point(points, entry.height.apexId), point(points, entry.base.firstId), point(points, entry.base.secondId)).foot);
    const count = placementCount(input.assembly, roles.length), roleMap = new Map(roles.map(entry => [entry.cellId, entry]));
    for (const entry of count.entries) {
        require(record(entry) && text(entry.sourceCellId) && roleMap.has(entry.sourceCellId) && isPolygonAreaIsometry(entry.transform) && dense(entry.pointMap));
        const source = roleMap.get(entry.sourceCellId)!;
        const required = [...new Set([...source.vertices, source.height.footId])], mapped: string[] = [];
        for (const mapping of entry.pointMap) {
            require(record(mapping) && text(mapping.sourceId) && text(mapping.targetId) && required.includes(mapping.sourceId));
            mapped.push(mapping.sourceId); register(points, mapping.targetId, transformPolygonAreaPoint(point(points, mapping.sourceId), entry.transform));
        }
        require(equalSets(mapped, required));
    }
    const lengths = measures(input.measures, points, true), cells = roles.map(entry => cell(entry, points, lengths, true));
    const cellMap = new Map(cells.map(entry => [entry.cellId, entry])), placements = count.entries.map(entry => placement(entry, points, cellMap, count.copyCount, true));
    const sourceAreaSum = makeSum(new Map(cells.map(entry => [entry.cellId, entry.area])));
    const assemblyAreaSum = makeSum(new Map(placements.map(entry => [entry.placementId, entry.area])));
    const targetBoundary = boundary(input.assembly.targetBoundary, points);
    const areaDerivation = input.assembly.areaDerivation;
    require(record(areaDerivation) && (areaDerivation.kind === 'rectangle-product' || areaDerivation.kind === 'triangle-area-sum'));
    const commonAssembly: Omit<PolygonAreaAssembly, 'areaDerivation'> = {copyCount: count.copyCount, targetBoundary, placements: twoOrMore(placements), areaSum: assemblyAreaSum,
        copyAreaProduct: affineCoefficientArithmetic('multiplication', sourceAreaSum.total, q(count.copyCount)),
        sourceAreaNormalization: affineCoefficientArithmetic('division', assemblyAreaSum.total, q(count.copyCount))};
    const assembly: PolygonAreaAssembly = areaDerivation.kind === 'triangle-area-sum'
        ? {...commonAssembly, areaDerivation: {kind: 'triangle-area-sum'}}
        : {...commonAssembly, areaDerivation: {kind: 'rectangle-product', firstMeasureId: areaDerivation.firstMeasureId,
            secondMeasureId: areaDerivation.secondMeasureId, product: affineCoefficientArithmetic('multiplication',
                measureAt(lengths, areaDerivation.firstMeasureId).value, measureAt(lengths, areaDerivation.secondMeasureId).value)}};
    require(record(input.context) && dense(input.context.dimensions, 1));
    const result: PolygonAreaDissectionProblem = {kind: 'polygon-area-dissection', points: oneOrMore([...points.values()]),
        units: {length: {...input.units.length, dimensions: {...input.units.length.dimensions}}, area: {...input.units.area, dimensions: {...input.units.area.dimensions}}},
        measures: oneOrMore(input.measures.map(entry => measureAt(lengths, entry.measureId))),
        source: {regionId: input.source.regionId, boundary: sourceBoundary, shapeFacts: buildPolygonAreaShapeFacts([...points.values()], sourceBoundary),
            cells: twoOrMore(cells), cuts: oneOrMore(buildPolygonAreaCuts([...points.values()], sourceBoundary, cells)), areaSum: sourceAreaSum, area: sourceAreaSum.total},
        assembly, context: {...input.context, dimensions: oneOrMore(input.context.dimensions.map(entry => ({...entry})))}};
    require(isPolygonAreaDissectionProblem(result), 'The complete polygon-area blueprint is inconsistent.');
    return result;
});

/** Derive source feet, then rigid target points, then the complete length/work graph. */
export function buildPolygonAreaDissectionProblem(input: PolygonAreaBuildInput): PolygonAreaDissectionProblem {
    try {
        return buildDissection(input);
    } catch (error) {
        throw new GeneratorValidationError('polygon-area-dissection', error instanceof Error ? error.message : 'Invalid polygon-area blueprint.');
    }
}
