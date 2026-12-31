import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {twoStepGeneralLabels, twoStepOperationCompatibility} from '../two-step-capabilities.ts';
import {storyCapabilities} from '../story-width-capabilities.ts';
import {roundingDomain, roundingWidths, roundingRangeProfiles} from './domain.ts';

export const widthProfiles = [
    '1//', '1/1/1', '1/2/1', '2//', '2/1/1', '2/2/1', '2/2/2', '2/3/1', '2/3/2',
    '2/4/1', '2/4/2', '3//', '3/23/1', '3/23/12', '3/23/2', '3/3/1', '3/3/12', '3/3/2',
    '3/4/2', '3/5/2', '4/24/12', '4/24/2', '4/34/1', '4/34/12', '4/34/2', '4/4/2', '5/35/2',
    '5/45/2'
];
const capabilities = storyCapabilities('rounding-story-canonical-domain', roundingRangeProfiles.map(({labels}) => labels), widthProfiles,
    (operations, range, smallest) => roundingWidths(roundingDomain(operations, range, smallest), operations));

export const spec: GeneratorSpec = {
    generatorId: 'arithmetic-word-problems-rounding',
    compatibility: [...twoStepOperationCompatibility, capabilities.rule],
    generalLabels: [...twoStepGeneralLabels, Area.IntegerRounding, Scope.ThreeOperands]
};

export const ArithmeticWordProblemsRoundingGeneratorSchema = capabilities.schema;
export type ArithmeticWordProblemsRoundingGeneratorConfig = ConfigFromSchema<typeof ArithmeticWordProblemsRoundingGeneratorSchema>;
