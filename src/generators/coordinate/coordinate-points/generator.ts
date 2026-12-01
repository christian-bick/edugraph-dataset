import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import {chooseWeightedIndex} from '../../../lib/weighted-choice.ts';
import {findCoordinateQuantityProfile} from './quantity-profiles.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {CoordinatePointsProblem, RationalCoordinateAxes, SignedRationalNotation} from '../../../types/problems.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {isRationalCoordinateAxes, makeCoordinateAxis, makeCoordinatePoint} from '../coordinate-helpers.ts';
import {CoordinatePointsGeneratorSchema, type CoordinatePointsGeneratorConfig} from './spec.ts';

const generatorId = 'coordinate-points';
export type CoordinatePointParameters = {id: string; xTickIndex: number; yTickIndex: number;
    notations?: {x: SignedRationalNotation; y: SignedRationalNotation}};

/** Exact located points are independent of reading, plotting or interpreting their signs. */
export function buildCoordinatePointsProblem(axes: RationalCoordinateAxes, points: readonly CoordinatePointParameters[]): CoordinatePointsProblem {
    if (!isRationalCoordinateAxes(axes) || !Array.isArray(points) || points.length === 0) {
        throw new GeneratorValidationError(generatorId, 'A coherent exact frame and nonempty points are required.');
    }
    const identifiers = new Set<string>();
    const located = Array.from(points).map(point => {
        if (!point || typeof point !== 'object' || identifiers.has(point.id)) {
            throw new GeneratorValidationError(generatorId, 'Point records must be dense and have unique identifiers.');
        }
        identifiers.add(point.id);
        return makeCoordinatePoint(point.id, axes, point.xTickIndex, point.yTickIndex, point.notations);
    });
    return {kind: 'coordinate-points', axes, points: [located[0]!, ...located.slice(1)]};
}

export class CoordinatePointsGenerator implements ProblemGenerator<CoordinatePointsProblem, CoordinatePointsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = CoordinatePointsGeneratorSchema;

    generate(config: CoordinatePointsGeneratorConfig): ProblemStub<CoordinatePointsProblem> {
        validateConfigFields(generatorId, config, ['quantityProfile']);
        const selected = config.quantityProfile;
        if (!selected || typeof selected !== 'object') throw new GeneratorValidationError(generatorId, 'A complete coordinate quantity profile is required.');
        const partition = findCoordinateQuantityProfile(selected);
        if (!partition) throw new GeneratorValidationError(generatorId, 'Unsupported coordinate quantity profile.');
        const candidate = partition.candidates[chooseWeightedIndex(partition.candidates.map(item => item.weight), random)]!;
        const signed = selected.signDomain === 'signed';
        const axes = {
            x: makeCoordinateAxis(makeSignedRational(candidate.x.numerator, candidate.x.denominator), signed ? -candidate.x.radius : 0, candidate.x.radius, selected.numberKind),
            y: makeCoordinateAxis(makeSignedRational(candidate.y.numerator, candidate.y.denominator), signed ? -candidate.y.radius : 0, candidate.y.radius, selected.numberKind)
        };
        const positions = candidate.positions;
        return {data: buildCoordinatePointsProblem(axes, positions.map(([xTickIndex, yTickIndex], index) =>
            ({id: String.fromCharCode(65 + index), xTickIndex, yTickIndex})))};
    }
}
