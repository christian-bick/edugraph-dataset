import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import {chooseWeightedIndex} from '../../../lib/weighted-choice.ts';
import {findPrismQuantityProfile, type PrismQuantityProfile} from './quantity-profiles.ts';
import {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {FractionalRectangularPrismVolumeProblem, IntegerRectangularPrismVolumeProblem, RectangularPrismCellGroup, RectangularPrismVolumeProblem, UnitCubeCell} from '../../../types/problems.ts';
import {buildFractionalRectangularPrismVolumeProblem} from '../fractional-rectangular-prism-helpers.ts';
import {VolumeRectangularPrismGeneratorConfig, VolumeRectangularPrismGeneratorSchema} from './spec.ts';

type Dimensions = IntegerRectangularPrismVolumeProblem['dimensions'];
const buildCells = ({length, width, height}: Dimensions): UnitCubeCell[] => {
    const cells: UnitCubeCell[] = [];
    for (let layer = 0; layer < height; layer++) {
        for (let row = 0; row < width; row++) {
            for (let column = 0; column < length; column++) {
                cells.push({column, row, layer});
            }
        }
    }
    return cells;
};

const groupCells = (
    cells: readonly UnitCubeCell[], count: number, axis: 'layer' | 'column'
): RectangularPrismCellGroup[] =>
    Array.from({length: count}, (_, index) => {
        const members = cells.filter(cell => cell[axis] === index);
        return {index, cells: members, cubeCount: members.length};
    });

export class VolumeRectangularPrismGenerator implements ProblemGenerator<
    RectangularPrismVolumeProblem, VolumeRectangularPrismGeneratorConfig
> {
    type: AbstractProblem['type'] = 'measurement';
    schema = VolumeRectangularPrismGeneratorSchema;

    generate(config: VolumeRectangularPrismGeneratorConfig & {quantityProfile: PrismQuantityProfile & {numberDomain: 'integer'}}): ProblemStub<IntegerRectangularPrismVolumeProblem>;
    generate(config: VolumeRectangularPrismGeneratorConfig & {quantityProfile: PrismQuantityProfile & {numberDomain: 'fractional'}}): ProblemStub<FractionalRectangularPrismVolumeProblem>;
    generate(config: VolumeRectangularPrismGeneratorConfig): ProblemStub<RectangularPrismVolumeProblem>;
    generate(config: VolumeRectangularPrismGeneratorConfig): ProblemStub<RectangularPrismVolumeProblem> {
        validateConfigFields('volume-rectangular-prism', config, ['quantityProfile']);
        const selected = config.quantityProfile;
        if (!selected || typeof selected !== 'object') throw new GeneratorValidationError('volume-rectangular-prism', 'A complete prism quantity profile is required.');
        const partition = findPrismQuantityProfile(selected);
        if (!partition) throw new GeneratorValidationError('volume-rectangular-prism', 'Unsupported prism quantity profile.');
        const candidate = partition.candidates[chooseWeightedIndex(partition.candidates.map(() => 1), random)]!;
        const relationProfile = selected.relationProfile;
        if (selected.numberDomain === 'fractional') return {data: buildFractionalRectangularPrismVolumeProblem({
            relationProfile, partitionDenominator: candidate.partitionDenominator,
            packingBounds: {columns: candidate.length, rows: candidate.width, layers: candidate.height}
        })};
        const shape = {length: candidate.length, width: candidate.width, height: candidate.height};
        const {length, width, height} = shape;
        const baseAreaSquareUnits = length * width;
        const volumeCubicUnits = baseAreaSquareUnits * height;
        const occupiedCells = buildCells(shape);
        const heightLayers = groupCells(occupiedCells, height, 'layer');
        const isTripleModel = relationProfile === 'triple-product'
            || relationProfile === 'associative-triple-product';

        return {data: {
            kind: 'rectangular-prism-volume',
            unitId: 'generic',
            unitCubeEdgeLength: 1,
            dimensions: shape,
            occupiedCells,
            heightLayers,
            baseAreaSquareUnits,
            cubeCount: occupiedCells.length,
            volumeCubicUnits,
            measuredInput: relationProfile === 'base-area-formula'
                ? {kind: 'base-area-height', baseAreaSquareUnits, heightUnits: height}
                : {kind: 'three-edges', lengthUnits: length, widthUnits: width, heightUnits: height},
            ...(relationProfile === 'packing-equivalence'
                ? {countedPackingEquivalence: {
                    cubesPerLayer: baseAreaSquareUnits,
                    layerCount: height,
                    countedCubes: occupiedCells.length,
                    unitCubeVolumeCubicUnits: 1 as const,
                    countedVolumeCubicUnits: occupiedCells.length
                }}
                : {}),
            ...(isTripleModel
                ? {modeledTripleProduct: {
                    factors: [length, width, height] as const,
                    cubesPerLayer: baseAreaSquareUnits,
                    layerCount: height,
                    product: volumeCubicUnits
                }}
                : {}),
            ...(relationProfile === 'associative-triple-product'
                ? {associativeRegrouping: {
                    widthHeightProduct: width * height,
                    columnSlices: groupCells(occupiedCells, length, 'column')
                }}
                : {})
        }};
    }
}
