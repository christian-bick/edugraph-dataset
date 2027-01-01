import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const domains = [
    [[Area.RationalNumberCharacterization, Scope.IrrationalNumbers], 'nonperiodic'],
    [[Area.Root, Area.RationalNumberCharacterization, Scope.IrrationalNumbers], 'root'],
    [[Area.DecimalNotation, Scope.RealNumbers, Scope.Base10, Scope.NumbersWithNegatives, Scope.NumbersWithZero, Scope.NumbersSmaller10], 'intervals'],
    [[Area.NestedIntervalCompleteness], 'nested-completeness']
] as const;

export const spec: GeneratorSpec = {generatorId: 'real-number-characterizations', generalLabels: []};

const alternatives = domains.map(([labels]) => labels);
export const RealNumberCharacterizationsGeneratorSchema = {
    domain: [[...new Set(alternatives.flat())], selectExactLabelSetMap(domains), alternatives]
} as const;
export type RealNumberCharacterizationsGeneratorConfig = ConfigFromSchema<typeof RealNumberCharacterizationsGeneratorSchema>;
