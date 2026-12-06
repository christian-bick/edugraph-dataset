import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'proportionality-candidates',
    generalLabels: [
        Area.ProportionIdentification, Scope.RationalNumbers,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithZero
    ]
};

export const ProportionalityCandidatesGeneratorSchema = {} as const;
export type ProportionalityCandidatesGeneratorConfig = ConfigFromSchema<typeof ProportionalityCandidatesGeneratorSchema>;
