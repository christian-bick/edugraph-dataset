import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {densityProfiles} from './domain.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {SpatialDensityProblem} from '../../../types/spatial-density-problems.ts';
import {SpatialDensityRelationsGeneratorSchema, type SpatialDensityRelationsGeneratorConfig} from './spec.ts';
import {rational} from '../../ratio/helpers.ts';

export class SpatialDensityRelationsGenerator implements ProblemGenerator<SpatialDensityProblem, SpatialDensityRelationsGeneratorConfig> {
    type = 'shape' as const;
    schema = SpatialDensityRelationsGeneratorSchema;

    generate(config: SpatialDensityRelationsGeneratorConfig) {
        validateConfigFields('spatial-density-relations', config, ['profile']);
        const group = densityProfiles[config.profile!];
        if (!group || !Number.isInteger(config.profile)) {
            throw new GeneratorValidationError('spatial-density-relations', 'Choose a supported density profile.');
        }
        const row = group.rows[Math.floor(random() * group.rows.length)]!;
        return {data: {...row, profile: group.profile, density: rational(row.measuredAmount, row.measuredExtent)}};
    }
}
