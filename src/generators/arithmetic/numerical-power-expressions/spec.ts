import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {type ConfigFromSchema, exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {numericProfileBundles, numericProfileLabels, resolveNumericProfile} from '../numerical-power-profiles.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';
import {matchesPowerRange, powerRangeContext, powerRangeLabels, resolvePowerRange} from './range-profile.ts';

// Four has an exact leaf; five/six retain the eligible family label until the ontology
// provides finer terms. Exact alternatives keep the >4 support selectable.
const structures = [[[Scope.TwoOperands], 'single-power'],
    [[Area.OrderOfOperations, Scope.FourOperands], 'mixed-four-operands'],
    [[Area.OrderOfOperations, Scope.MultipleOperands], 'mixed-many-operands']] as const;
const structureLabels = [Area.OrderOfOperations, Scope.TwoOperands, Scope.FourOperands, Scope.MultipleOperands];
const structureChoices = structures.map(([labels]) => labels);
const resolveStructure = withLabelChoices(exactResolver((labels: string[]) => {
    const present = structureLabels.filter(label => labels.includes(label));
    return structures.find(([bundle]) => bundle.length === present.length && bundle.every(label => present.includes(label)))?.[1];
}), {kind: 'alternatives', alternatives: structureChoices});
const exponents = [[[], 'allow-zero'], [[Scope.PositiveExponent], 'positive']] as const;

export const spec: GeneratorSpec = {
    generatorId: 'numerical-power-expressions',
    generalLabels: [Area.ArithmeticExpression, Area.Exponentiation, Scope.IntegerExponent,
        Scope.RationalNumbers],
    compatibility: [
        generatorLabelRule('single-power-numeric-profile', powerRangeContext, selected =>
            resolveNumericProfile(powerRangeContext.filter(selected)) !== undefined),
        generatorLabelRule('power-canonical-range', [...powerRangeContext, ...powerRangeLabels], matchesPowerRange)
    ]
};

export const NumericalPowerExpressionsGeneratorSchema = {
    structure: [structureLabels, resolveStructure, structureChoices],
    exponents: [[Scope.PositiveExponent], selectExactLabelSetMap(exponents), exponents.map(([labels]) => labels)],
    numericProfile: [numericProfileLabels, resolveNumericProfile, numericProfileBundles],
    range: [powerRangeLabels, resolvePowerRange, powerRangeLabels.map(label => [label])]
} as const;

export type NumericalPowerExpressionsGeneratorConfig = ConfigFromSchema<typeof NumericalPowerExpressionsGeneratorSchema>;
