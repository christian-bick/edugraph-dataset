import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {twoStepGeneralLabels, twoStepOperationCompatibility} from '../two-step-capabilities.ts';
import {storyCapabilities} from '../story-width-capabilities.ts';
import {roundingDomain, roundingWidths, roundingRangeProfiles, widthProfiles} from './domain.ts';

export {widthProfiles};

const capabilities = storyCapabilities(
    'rounding-story-canonical-domain',
    roundingRangeProfiles.map(({labels}) => labels),
    widthProfiles,
    (operations, range, smallest) =>
        roundingWidths(roundingDomain(operations, range, smallest), operations)
);

export const spec: GeneratorSpec = {
    generatorId: 'arithmetic-word-problems-rounding',
    compatibility: [...twoStepOperationCompatibility, capabilities.rule],
    generalLabels: [...twoStepGeneralLabels, Area.IntegerRounding, Scope.ThreeOperands]
};

export const ArithmeticWordProblemsRoundingGeneratorSchema = capabilities.schema;
export type ArithmeticWordProblemsRoundingGeneratorConfig = ConfigFromSchema<typeof ArithmeticWordProblemsRoundingGeneratorSchema>;
