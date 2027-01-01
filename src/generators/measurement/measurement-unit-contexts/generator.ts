import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {unitChoiceScales, type RepeatableUnitChoice, type UnitChoiceRepeatableKind} from '../../../types/measurement-unit-choice.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {turnChoiceDegrees} from '../../../types/problem-guards/measurement-unit-choice.ts';
import type {MeasurementUnitChoiceProblem} from '../../../types/problems.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {MeasurementUnitContextsGeneratorSchema, type MeasurementUnitContextsGeneratorConfig as Config} from './spec.ts';

const id = 'measurement-unit-contexts';
function repeatableContext(piece: UnitChoiceRepeatableKind): RepeatableUnitChoice {
    const shared = {kind: 'repeatable-unit-choice' as const, available: pick(['calibrated', 'matching-pieces'] as const)};
    switch (piece) {
        case 'strips':
            return {...shared, piece, extent: {columns: randomInteger(6, 9), rows: 1, layers: 1}, sideCentimeters: randomInteger(4, 6)};
        case 'tiles':
            return {...shared, piece, extent: {columns: randomInteger(3, 4), rows: 2, layers: 1}, sideCentimeters: randomInteger(2, 3)};
        case 'cubes':
            return {...shared, piece, extent: {columns: pick([2, 3] as const), rows: 2, layers: 2}, sideCentimeters: pick([3, 4])};
    }
}

export class MeasurementUnitContextsGenerator implements ProblemGenerator<MeasurementUnitChoiceProblem, Config> {
    type: AbstractProblem['type'] = 'measurement';
    schema = MeasurementUnitContextsGeneratorSchema;

    generate(config: Config): ProblemStub<MeasurementUnitChoiceProblem> {
        validateConfigFields(id, config, ['profile']);
        const profile = config.profile;
        switch (profile) {
            case 'strips':
            case 'tiles':
            case 'cubes':
                return {data: repeatableContext(profile)};
            case 'angle':
                return {data: {kind: 'turn-unit-choice', degrees: pick(turnChoiceDegrees),
                    display: pick(['degrees', 'fraction-of-turn'] as const)}};
            default: {
                if (!profile || !Object.hasOwn(unitChoiceScales, profile)) {
                    throw new GeneratorValidationError(id, 'Choose an authored measurement-unit context.');
                }
                const {factor} = unitChoiceScales[profile];
                const whole = randomInteger(profile === 'duration' ? 3 : 2, 7);
                const quarterParts = pick([0, 0, 1, 2, 3]);
                return {data: {kind: 'scaled-unit-choice', scale: profile, smallerCount: whole * factor + quarterParts * (factor / 4)}};
            }
        }
    }
}
