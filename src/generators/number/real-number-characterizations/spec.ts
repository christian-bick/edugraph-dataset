import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const domains = [
    [[Area.RationalNumberCharacterization, Scope.IrrationalNumbers], 'nonperiodic'],
    [[Area.Root, Area.RationalNumberCharacterization, Scope.IrrationalNumbers], 'root'],
    [[Area.DecimalNotation, Scope.RealNumbers, Scope.Base10, Scope.NumbersWithNegatives, Scope.NumbersWithZero, Scope.NumbersSmaller10], 'intervals']
] as const;

export const spec: GeneratorSpec = {generatorId: 'real-number-characterizations', generalLabels: []};

export const RealNumberCharacterizationsGeneratorSchema = {
    domain: [[...new Set(domains.flatMap(([labels]) => labels))], selectExactLabelSetMap(domains), domains.map(([labels]) => labels)]
} as const;
export type RealNumberCharacterizationsGeneratorConfig = ConfigFromSchema<typeof RealNumberCharacterizationsGeneratorSchema>;
