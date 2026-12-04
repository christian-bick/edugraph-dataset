import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {type ConfigFromSchema, exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {numericProfileBundles, numericProfileLabels, resolveNumericProfile} from '../numerical-power-profiles.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';
import {powerRangeLabels, powerRanges, resolvePowerRange, singlePowerRangeCandidates} from './range-profile.ts';

// Four has an exact leaf; five/six retain the eligible family label until the ontology
// provides finer terms. Exact alternatives keep the >4 support selectable.
const structures = [[[Scope.TwoOperands], 'single-power'],
    [[Area.OrderOfOperations, Scope.FourOperands], 'mixed-four-operands'],
    [[Area.OrderOfOperations, Scope.OperandCardinality], 'mixed-many-operands']] as const;
const structureLabels = [Area.OrderOfOperations, Scope.TwoOperands, Scope.FourOperands, Scope.OperandCardinality];
const resolveStructure = withLabelChoices(exactResolver((labels: string[]) => {
    const present = structureLabels.filter(label => labels.includes(label));
    return structures.find(([bundle]) => bundle.length === present.length && bundle.every(label => present.includes(label)))?.[1];
}), {kind: 'alternatives', alternatives: structures.map(([labels]) => labels)});
const exponents = [[[], 'allow-zero'], [[Scope.PositiveExponent], 'positive']] as const;

export const spec: GeneratorSpec = {
    generatorId: 'numerical-power-expressions',
    generalLabels: [Area.ArithmeticExpression, Area.Exponentiation, Scope.IntegerExponent,
        Scope.RationalNumbers],
    compatibility: [generatorLabelRule('single-power-numeric-profile',
        [Area.OrderOfOperations, Scope.PositiveExponent, ...numericProfileLabels], selected => {
            const labels = numericProfileLabels.filter(label => selected(label));
            return numericProfileBundles.some((bundle, index) => labels.length === bundle.length
                && bundle.every(label => selected(label))
                && !(index === 3 && selected(Scope.PositiveExponent) && !selected(Area.OrderOfOperations)));
        }), generatorLabelRule('power-canonical-range',
        [Area.OrderOfOperations, Scope.PositiveExponent, ...numericProfileLabels, ...powerRangeLabels], selected => {
            const rangeIndex = powerRangeLabels.findIndex(selected);
            if (rangeIndex < 0) return false;
            const profileIndex = numericProfileBundles.findIndex(bundle => bundle.every(selected));
            return profileIndex >= 0 && (selected(Area.OrderOfOperations)
                || singlePowerRangeCandidates(selected(Scope.PositiveExponent),
                    (profileIndex + 1) as 1 | 2 | 3 | 4, powerRanges[rangeIndex]!).length > 0);
        })]
};

export const NumericalPowerExpressionsGeneratorSchema = {
    structure: [structureLabels, resolveStructure, structures.map(([labels]) => labels)],
    exponents: [[Scope.PositiveExponent], selectExactLabelSetMap(exponents), exponents.map(([labels]) => labels)],
    numericProfile: [numericProfileLabels, resolveNumericProfile, numericProfileBundles],
    range: [powerRangeLabels, resolvePowerRange, powerRangeLabels.map(label => [label])]
} as const;

export type NumericalPowerExpressionsGeneratorConfig = ConfigFromSchema<typeof NumericalPowerExpressionsGeneratorSchema>;
