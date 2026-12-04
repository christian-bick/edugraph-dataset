import {isRecord as record} from '../../types/problem-guards/values.ts';
import type {FractionalPrismPackingBounds, AlgebraicScalar, ExactCoefficientArithmetic, UnitCubeCell,
    RectangularPrismCellGroup, FractionalRectangularPrismVolumeProblem} from '../../types/problems.ts';
import {affineCoefficientArithmetic} from '../algebra/algebra-affine-helpers.ts';
import {fail, measures, nonintegralInput, cellAt, scalar} from '../../types/problem-guards/fractional-rectangular-prism.ts';
import {withGeneratorValidation} from '../validated-calculation.ts';

export type FractionalPrismRelationProfile = 'packing-count' | 'packing-equivalence'
    | 'triple-product' | 'associative-triple-product' | 'edge-formula' | 'base-area-formula';
export type FractionalRectangularPrismBuildInput = Readonly<{
    packingBounds: FractionalPrismPackingBounds;
    partitionDenominator: number;
    relationProfile: FractionalPrismRelationProfile;
}>;
const product = (first: AlgebraicScalar, second: AlgebraicScalar): ExactCoefficientArithmetic =>
    affineCoefficientArithmetic('multiplication', first, second);
function groups(cells: readonly UnitCubeCell[], count: number, axis: 'column' | 'layer'): RectangularPrismCellGroup[] {
    return Array.from({length: count}, (_, index) => {
        const members = cells.filter(cell => cell[axis] === index);
        return {index, cells: members, cubeCount: members.length};
    });
}

/** Pure model construction; relation input selects real proofs, never a learner action. */
export const buildFractionalRectangularPrismVolumeProblem = withGeneratorValidation('volume-rectangular-prism', function (input: FractionalRectangularPrismBuildInput): FractionalRectangularPrismVolumeProblem {
    if (!record(input) || !['packing-count', 'packing-equivalence', 'triple-product', 'associative-triple-product',
        'edge-formula', 'base-area-formula'].includes(input.relationProfile)) return fail('Expected a supported mathematical relation.');
    const m = measures(input.packingBounds, input.partitionDenominator), baseInput = input.relationProfile === 'base-area-formula';
    if (!nonintegralInput(m, baseInput)) return fail('A selected measured input must be genuinely nonintegral.');
    // A complete JS array cannot represent a length beyond this intrinsic array limit.
    if (m.cubeCount > 0xffffffff) return fail('The complete packing exceeds representable array length.');
    const cells = Array.from({length: m.cubeCount}, (_, index) => cellAt(index, m));
    const count = (value: number) => scalar(BigInt(value));
    const data: FractionalRectangularPrismVolumeProblem = {
        kind: 'fractional-rectangular-prism-volume', unitId: 'generic', partitionDenominator: m.denominator,
        unitCubeEdgeLength: m.c, unitCubeFaceAreaSquareUnits: m.face, unitCubeVolumeCubicUnits: m.cube,
        unitCubeProducts: {faceArea: product(m.c, m.c), volume: product(m.face, m.c)},
        packingBounds: {columns: m.columns, rows: m.rows, layers: m.layers}, occupiedCells: cells,
        heightLayers: groups(cells, m.layers, 'layer'), cubesPerLayer: m.cubesPerLayer, cubeCount: m.cubeCount,
        countProducts: {layerCount: product(count(m.columns), count(m.rows)), totalCount: product(count(m.cubesPerLayer), count(m.layers))},
        dimensions: {length: m.length, width: m.width, height: m.height}, baseAreaSquareUnits: m.base, volumeCubicUnits: m.volume,
        physicalProducts: {baseArea: product(m.length, m.width), volume: product(m.base, m.height)},
        packingVolumeProduct: product(count(m.cubeCount), m.cube),
        measuredInput: baseInput ? {kind: 'base-area-height', baseAreaSquareUnits: m.base, heightUnits: m.height}
            : {kind: 'three-edges', lengthUnits: m.length, widthUnits: m.width, heightUnits: m.height}
    };
    const counting = input.relationProfile === 'packing-count' || input.relationProfile === 'packing-equivalence';
    const triple = input.relationProfile === 'triple-product' || input.relationProfile === 'associative-triple-product';
    return {...data,
        ...(counting ? {countingTrace: cells.map((cell, index) => ({cell, ordinal: index + 1}))} : {}),
        ...(input.relationProfile === 'packing-equivalence' ? {countedPackingEquivalence: {
            edgeScaleProducts: [product(count(m.columns), m.c), product(count(m.rows), m.c), product(count(m.layers), m.c)] as const,
            layerVolumeCubicUnits: m.layerVolume, countedLayerVolumeProduct: product(count(m.cubesPerLayer), m.cube),
            measuredLayerVolumeProduct: product(m.base, m.c), completeLayerVolumeProduct: product(count(m.layers), m.layerVolume)
        }} : {}),
        ...(triple ? {modeledTripleProduct: {factors: [m.length, m.width, m.height] as const,
            cubesPerLayer: m.cubesPerLayer, layerCount: m.layers, product: m.volume}} : {}),
        ...(input.relationProfile === 'associative-triple-product' ? {associativeRegrouping: {
            widthHeightProduct: m.widthHeight, widthHeightArithmetic: product(m.width, m.height),
            alternativeVolumeProduct: product(m.length, m.widthHeight), columnSlices: groups(cells, m.columns, 'column')
        }} : {})};
});
