import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {SpatialDensityProblem} from '../../../types/spatial-density-problems.ts';
import {SpatialDensityRelationsGeneratorSchema, type SpatialDensityRelationsGeneratorConfig} from './spec.ts';
import {rational} from '../../ratio/helpers.ts';

const integer = (low: number, high: number): number => low + Math.floor(random() * (high - low + 1));

export class SpatialDensityRelationsGenerator implements ProblemGenerator<SpatialDensityProblem, SpatialDensityRelationsGeneratorConfig> {
    type = 'shape' as const;
    schema = SpatialDensityRelationsGeneratorSchema;

    generate(config: SpatialDensityRelationsGeneratorConfig) {
        validateConfigFields('spatial-density-relations', config, ['profile']);
        const {profile} = config;
        if (!profile) throw new GeneratorValidationError('spatial-density-relations', 'Choose the spatial unit.');
        const groupExtent = integer(2, 6);
        const groupAmount = profile === 'imperial-area' ? 100 * integer(3, 17) : integer(4, 19);
        const groups = integer(2, 6);
        const otherGroups = groups + integer(1, 4);
        return {data: {profile, measuredExtent: groupExtent * groups, measuredAmount: groupAmount * groups,
            density: rational(groupAmount, groupExtent), requestedExtent: groupExtent * otherGroups,
            expectedAmount: groupAmount * otherGroups}};
    }
}
