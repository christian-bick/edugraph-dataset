import {Scope} from 'edugraph-ts';
import {canonicalRangeProfiles} from '../../../lib/canonical-range-labels.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {twoStepGeneralLabels, twoStepOperationCompatibility} from '../two-step-capabilities.ts';
import {storyCapabilities} from '../story-width-capabilities.ts';
import {twoStepDomain, twoStepWidths, widthProfiles} from './domain.ts';

export {widthProfiles};

const profiles = canonicalRangeProfiles.filter(({range}) => range.max <= 100 && [0, 5, 10, 20].includes(range.min));
const capabilities = storyCapabilities(
    'two-step-canonical-band',
    profiles.map(({labels}) => labels),
    widthProfiles,
    (operations, range, smallest) =>
        twoStepWidths(twoStepDomain(operations, range, smallest), operations)
);

export const spec: GeneratorSpec = {
    generatorId: 'arithmetic-word-problems-two-step',
    compatibility: [...twoStepOperationCompatibility, capabilities.rule],
    generalLabels: [...twoStepGeneralLabels, Scope.ThreeOperands]
};

export const ArithmeticWordProblemsTwoStepGeneratorSchema = capabilities.schema;
// The public label bundles admit one or two digits. Preserve the existing direct
// division-then-multiplication order: 100 / 100 * 100 has three-digit primitives.
export type ArithmeticWordProblemsTwoStepGeneratorConfig = Omit<ConfigFromSchema<typeof ArithmeticWordProblemsTwoStepGeneratorSchema>, 'smallestOperandDigits'>
    & {smallestOperandDigits?: 1 | 2 | 3};
