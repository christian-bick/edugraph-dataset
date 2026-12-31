import {Area, Scope} from 'edugraph-ts';
import {canonicalRangeProfiles} from '../../../lib/canonical-range-labels.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {twoStepGeneralLabels, twoStepOperationCompatibility} from '../two-step-capabilities.ts';
import {storyCapabilities} from '../story-width-capabilities.ts';
import {letterEquationDomain, letterEquationWidths} from './domain.ts';

export const widthProfiles = [
    '1//', '1/1/1', '1/2/1', '2//', '2/1/1', '2/12/1', '2/12/12', '2/2/1', '2/2/12',
    '2/2/2', '2/3/1', '2/3/2', '2/4/1', '2/4/2', '3//', '3/13/12', '3/23/1', '3/23/12',
    '3/23/2', '3/3/1', '3/3/12', '3/3/2', '3/4/1', '3/4/2', '3/5/1', '3/5/2', '4//',
    '4/24/12', '4/24/2', '4/34/1', '4/34/12', '4/34/2', '4/4/1', '4/4/12', '4/4/2', '4/5/1',
    '4/5/2', '5//', '5/35/12', '5/35/2', '5/45/1', '5/45/12', '5/45/2', '5/5/1', '5/5/12',
    '5/5/2'
];
const profiles = canonicalRangeProfiles.filter(({range}) => [0, 5, 10, 20].includes(range.min));
const capabilities = storyCapabilities('letter-equation-canonical-band', profiles.map(({labels}) => labels), widthProfiles,
    (operations, range, smallest) => letterEquationWidths(letterEquationDomain(operations, range, smallest), operations));

export const spec: GeneratorSpec = {
    generatorId: 'arithmetic-word-problems-letter-equation',
    compatibility: [...twoStepOperationCompatibility, capabilities.rule],
    generalLabels: [...twoStepGeneralLabels, Area.Equation, Scope.ThreeOperands]
};

export const ArithmeticWordProblemsLetterEquationGeneratorSchema = capabilities.schema;
export type ArithmeticWordProblemsLetterEquationGeneratorConfig = ConfigFromSchema<typeof ArithmeticWordProblemsLetterEquationGeneratorSchema>;
