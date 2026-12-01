import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {MeasurementDataProblem} from '../../../types/problems.ts';
import {
    makeEighthUnitObservations, makeHalfUnitObservations,
    makeProfiledQuarterUnitObservations, makeWholeUnitObservations
} from '../measurement-data-helpers.ts';
import {MeasurementDataGeneratorConfig, MeasurementDataGeneratorSchema} from './spec.ts';
import {measurementDataProfiles} from './profiles.ts';

export class MeasurementDataGenerator implements ProblemGenerator<MeasurementDataProblem, MeasurementDataGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = MeasurementDataGeneratorSchema;

    generate(config: MeasurementDataGeneratorConfig): ProblemStub<MeasurementDataProblem> {
        validateConfigFields('measurement-data', config, ['numberProfile', 'unitScale', 'useSingleFrame']);
        const profile = measurementDataProfiles.find(entry => entry.profile.id === config.numberProfile?.id)?.profile;
        if (!profile || profile.kind !== config.numberProfile?.kind || profile.subdivisions !== config.numberProfile?.subdivisions
            || profile.hasWholeMeasurements !== config.numberProfile?.hasWholeMeasurements
            || !['cm', 'in'].includes(config.unitScale!) || typeof config.useSingleFrame !== 'boolean') {
            throw new GeneratorValidationError('measurement-data', 'Expected a complete admitted number profile, unit and frame.');
        }
        if ((config.useSingleFrame && profile.kind === 'integer')
            || (profile.kind === 'fraction' && profile.subdivisions !== (config.useSingleFrame ? 8 : 4))) {
            throw new GeneratorValidationError('measurement-data', 'The number profile does not satisfy its frame context.');
        }
        const subdivisions = profile.subdivisions;
        const observations = subdivisions === 2 ? makeHalfUnitObservations()
            : subdivisions === 8 ? makeEighthUnitObservations()
            : subdivisions === 4 ? makeProfiledQuarterUnitObservations(profile.hasWholeMeasurements)
            : makeWholeUnitObservations();
        return {data: {
            unit: config.unitScale!,
            subdivisions,
            observations
        }};
    }
}
