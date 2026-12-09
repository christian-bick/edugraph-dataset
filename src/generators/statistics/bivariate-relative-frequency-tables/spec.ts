import {Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../lib/target-policies.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'bivariate-relative-frequency-tables',
    generalLabels: [Area.FrequencyDistribution, Area.ConditionalRelativeFrequency],
    compatibility: [requireTargetLabels('request-all-relative-frequency-denominators', [
        Area.FrequencyDistribution, Area.ConditionalRelativeFrequency
    ])]
};
export const BivariateRelativeFrequencyTablesGeneratorSchema = {} as const;
export type BivariateRelativeFrequencyTablesGeneratorConfig = ConfigFromSchema<typeof BivariateRelativeFrequencyTablesGeneratorSchema>;
