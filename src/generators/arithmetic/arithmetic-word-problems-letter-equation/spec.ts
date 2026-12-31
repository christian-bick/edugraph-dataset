import {Area, Scope} from 'edugraph-ts';
import {canonicalRangeProfiles} from '../../../lib/canonical-range-labels.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {twoStepGeneralLabels, twoStepOperationCompatibility} from '../two-step-capabilities.ts';
import {storyCapabilities} from '../story-width-capabilities.ts';
import {letterEquationDomain, letterEquationWidths, widthProfiles} from './domain.ts';

export {widthProfiles};

const profiles = canonicalRangeProfiles.filter(({range}) => [0, 5, 10, 20].includes(range.min));
const capabilities = storyCapabilities(
    'letter-equation-canonical-band',
    profiles.map(({labels}) => labels),
    widthProfiles,
    (operations, range, smallest) =>
        letterEquationWidths(letterEquationDomain(operations, range, smallest), operations)
);

export const spec: GeneratorSpec = {
    generatorId: 'arithmetic-word-problems-letter-equation',
    compatibility: [...twoStepOperationCompatibility, capabilities.rule],
    generalLabels: [...twoStepGeneralLabels, Area.Equation, Scope.ThreeOperands]
};

export const ArithmeticWordProblemsLetterEquationGeneratorSchema = capabilities.schema;
export type ArithmeticWordProblemsLetterEquationGeneratorConfig = ConfigFromSchema<typeof ArithmeticWordProblemsLetterEquationGeneratorSchema>;
