import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import {chooseWeightedIndex} from '../../../lib/weighted-choice.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {RationalCoordinateAxis, RationalNumberlineValuesProblem, SignedRationalNotation} from '../../../types/problems.ts';
import {isRationalCoordinateAxis, makeCoordinateAxis, makeCoordinateLocation} from '../../coordinate/coordinate-helpers.ts';
import {makeSignedRational} from '../signed-rational-helpers.ts';
import {RationalNumberlineValuesGeneratorSchema, type RationalNumberlineValuesGeneratorConfig} from './spec.ts';
import {rationalLineProfiles} from './profiles.ts';

const generatorId = 'rational-numberline-values';

/** One canonical location supports reading and positioning on either visual orientation. */
export function buildRationalNumberlineValuesProblem(axis: RationalCoordinateAxis, tickIndex: number,
    notation?: SignedRationalNotation): RationalNumberlineValuesProblem {
    if (!isRationalCoordinateAxis(axis) || axis.ticks.length < 3) {
        throw new GeneratorValidationError(generatorId, 'A complete exact axis with at least three ticks is required.');
    }
    return {kind: 'rational-numberline-values', axis, point: makeCoordinateLocation(axis, tickIndex, notation)};
}

export class RationalNumberlineValuesGenerator implements ProblemGenerator<RationalNumberlineValuesProblem, RationalNumberlineValuesGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = RationalNumberlineValuesGeneratorSchema;

    generate(config: RationalNumberlineValuesGeneratorConfig): ProblemStub<RationalNumberlineValuesProblem> {
        validateConfigFields(generatorId, config, ['numberProfile']);
        const selected = config.numberProfile!;
        const group = rationalLineProfiles.find(({value}) => selected.numberKind === value.numberKind
            && selected.signDomain === value.signDomain && selected.upper === value.upper && selected.partition === value.partition);
        if (!group) throw new GeneratorValidationError(generatorId, 'Choose an admitted rational numberline profile.');
        const {numberKind, signDomain} = group.value;
        const {radius, stepNumerator, denominator, precision, point: tickIndex} =
            group.rows[chooseWeightedIndex(group.rows.map(row => row.weight), random)]!;
        const signed = signDomain === 'signed';
        const step = makeSignedRational(stepNumerator, denominator);
        const axis = makeCoordinateAxis(step, signed ? -radius : 0, radius, numberKind, precision);
        const notation: SignedRationalNotation | undefined = numberKind === 'fraction'
            ? {kind: 'fraction', numerator: tickIndex - axis.zeroIndex, denominator} : undefined;
        return {data: buildRationalNumberlineValuesProblem(axis, tickIndex, notation)};
    }
}
