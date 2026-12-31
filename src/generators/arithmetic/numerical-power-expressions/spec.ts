import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {type ConfigFromSchema, exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {numericProfileBundles, numericProfileLabels, resolveNumericProfile} from '../numerical-power-profiles.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';
import {matchesPowerRange, powerRangeContext, powerRangeLabels, resolvePowerRange} from './range-profile.ts';

// Four has an exact leaf; five/six retain the eligible family label until the ontology
// provides finer terms. Exact alternatives keep the >4 support selectable.
const factorRoles = [Area.PowerBase, Area.Exponent] as const;
const structures = [[[Scope.TwoOperands], 'single-power'],
    [[Area.OrderOfOperations, Scope.FourOperands], 'mixed-four-operands'],
    [[Area.OrderOfOperations, Scope.MultipleOperands], 'mixed-many-operands']] as const;
const structureLabels = [Area.OrderOfOperations, Scope.TwoOperands, Scope.FourOperands, Scope.MultipleOperands];
const structureChoices = structures.map(([labels]) => labels);
const resolveStructure = withLabelChoices(exactResolver((labels: string[]) => {
    const present = structureLabels.filter(label => labels.includes(label));
    if (factorRoles.every(label => labels.includes(label))) {
        return present.every(label => label === Scope.TwoOperands) ? 'single-power' : undefined;
    }
    return structures.find(([bundle]) => bundle.length === present.length && bundle.every(label => present.includes(label)))?.[1];
}), {
    kind: 'alternatives', alternatives: structureChoices, contextLabels: factorRoles,
    restrictions: [{whenAll: factorRoles, alternatives: [structures[0][0]]}]
});
const legacyExponents = [[[], 'allow-zero'], [[Scope.PositiveExponent], 'positive']] as const;
const exponents = [...legacyExponents, [[Scope.PositiveExponent, ...factorRoles], 'factor-positive']] as const;

const resolveExpressionProfile = withLabelChoices(exactResolver((labels: string[]) => {
    const profile = resolveNumericProfile(labels);
    return factorRoles.every(label => labels.includes(label)) && profile !== 1 ? undefined : profile;
}), {
    ...resolveNumericProfile.labelChoices!, kind: 'alternatives',
    contextLabels: [...resolveNumericProfile.labelChoices!.contextLabels!, ...factorRoles],
    restrictions: [{whenAll: factorRoles, alternatives: [numericProfileBundles[0]]}]
});

export const spec: GeneratorSpec = {
    generatorId: 'numerical-power-expressions',
    generalLabels: [Area.ArithmeticExpression, Area.Exponentiation, Scope.IntegerExponent,
        Scope.RationalNumbers],
    compatibility: [
        generatorLabelRule('single-power-numeric-profile', [...powerRangeContext, ...factorRoles, Scope.TwoOperands], selected => {
            const profile = resolveNumericProfile(powerRangeContext.filter(selected));
            return factorRoles.every(selected)
                ? profile === 1 && selected(Scope.PositiveExponent) && selected(Scope.TwoOperands)
                : profile !== undefined;
        }),
        generatorLabelRule('power-canonical-range', [...powerRangeContext, ...powerRangeLabels], matchesPowerRange)
    ]
};

export const NumericalPowerExpressionsGeneratorSchema = {
    structure: [structureLabels, resolveStructure, structureChoices],
    exponents: [[Scope.PositiveExponent, ...factorRoles], selectExactLabelSetMap(exponents), legacyExponents.map(([labels]) => labels)],
    numericProfile: [numericProfileLabels, resolveExpressionProfile, numericProfileBundles],
    range: [powerRangeLabels, resolvePowerRange, powerRangeLabels.map(label => [label])]
} as const;

export type NumericalPowerExpressionsGeneratorConfig = ConfigFromSchema<typeof NumericalPowerExpressionsGeneratorSchema>;
