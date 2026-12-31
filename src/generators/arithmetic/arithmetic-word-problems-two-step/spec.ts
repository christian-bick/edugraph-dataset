import {Scope} from 'edugraph-ts';
import {canonicalRangeProfiles} from '../../../lib/canonical-range-labels.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {twoStepGeneralLabels, twoStepOperationCompatibility} from '../two-step-capabilities.ts';
import {storyCapabilities} from '../story-width-capabilities.ts';
import {twoStepDomain, twoStepWidths} from './domain.ts';

export const widthProfiles = [
    '1//', '1/1/1', '1/2/1', '2//', '2/1/1', '2/12/1', '2/12/12', '2/2/1', '2/2/12',
    '2/2/2', '2/3/1', '2/3/2', '3//', '3/13/12', '3/13/13', '3/23/1', '3/23/12', '3/23/2',
    '3/3/1', '3/3/12', '3/3/13', '3/3/2', '3/3/3'
];
const profiles = canonicalRangeProfiles.filter(({range}) => range.max <= 100 && [0, 5, 10, 20].includes(range.min));
const capabilities = storyCapabilities('two-step-canonical-band', profiles.map(({labels}) => labels), widthProfiles,
    (operations, range, smallest) => twoStepWidths(twoStepDomain(operations, range, smallest), operations));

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
