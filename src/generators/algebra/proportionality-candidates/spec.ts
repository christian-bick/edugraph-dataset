import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'proportionality-candidates',
    generalLabels: [
        Area.ProportionIdentification, Scope.RationalNumbers,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithZero
    ]
};

export const ProportionalityCandidatesGeneratorSchema = {
    range: [[Scope.NumbersSmaller5, Scope.NumbersSmaller10], selectWeightedLabelSetMap([
        [[Scope.NumbersSmaller5], 5, 11], [[Scope.NumbersSmaller10], 10, 1]
    ])]
} as const;
export type ProportionalityCandidatesGeneratorConfig = ConfigFromSchema<typeof ProportionalityCandidatesGeneratorSchema>;
