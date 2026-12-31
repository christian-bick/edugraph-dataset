import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {type ConfigFromSchema, withLabelChoices} from '../../../types/schema.ts';

const laws = [
    ['commute-addends', [Area.Addition, Area.CommutativeLaw]],
    ['associate-addends', [Area.Addition, Area.AssociativeLaw]],
    ['commute-factors', [Area.Multiplication, Area.CommutativeLaw]],
    ['associate-factors', [Area.Multiplication, Area.AssociativeLaw]],
    ['distribute-product', [Area.Multiplication, Area.Addition, Area.DistributiveLaw]],
    ['commute-after-subtraction', [Area.Addition, Area.Subtraction, Area.InverseElement, Area.CommutativeLaw]],
    ['associate-after-subtraction', [Area.Addition, Area.Subtraction, Area.InverseElement, Area.AssociativeLaw]],
    ['replace-division', [Area.Multiplication, Area.Division, Area.InverseElement]],
    ['distribute-quotient', [Area.Multiplication, Area.Division, Area.Addition, Area.DistributiveLaw]]
] as const;

const forms = [
    ['integer', [Scope.IntegerNumbers, Scope.SingleDigitSmallestOperand, Scope.TwoDigitLargestOperand, Scope.NumbersSmaller100]],
    ['fraction', [Scope.ProperFractions, Scope.NumbersSmaller5]],
    ['decimal', [Scope.DecimalNumbers, Scope.NumbersSmaller5]]
] as const;
const signs = [[false, Scope.NumbersWithoutNegatives], [true, Scope.NumbersWithNegatives]] as const;

const signedRationalProfiles = laws.flatMap(([law, labels]) => {
    const additiveInverse = law === 'commute-after-subtraction' || law === 'associate-after-subtraction';
    const inputs = law === 'replace-division' || law === 'distribute-quotient'
        ? ['fraction', 'decimal'] as const : [undefined];
    return inputs.map(divisor => [[...labels, ...(divisor ? [Scope.FractionDividend,
        divisor === 'fraction' ? Scope.FractionDivisor : Scope.DecimalDivisor] : []),
        Scope.RationalNumbers, Scope.NumbersWithNegatives, Scope.NumbersSmaller5,
        additiveInverse ? Scope.NumbersWithZero : Scope.NumbersWithoutZero,
        law === 'replace-division' ? Scope.TwoOperands : Scope.ThreeOperands], {law, form: 'rational', signed: true, divisor}] as const);
});

const evaluatedProfiles = laws.slice(0, 5).flatMap(([law, labels]) => forms.flatMap(([form, numericLabels]) =>
    signs.map(([signed, sign]) => [[...labels, Area.ArithmeticEvaluation, Scope.MultiStep, ...numericLabels,
        sign, Scope.NumbersWithoutZero, Scope.ThreeOperands], {law, form, signed, divisor: undefined}] as const)));

export const propertyProfiles = [...signedRationalProfiles, ...evaluatedProfiles];
const variants = propertyProfiles.map(([labels]) => labels);
const supported = [...new Set(variants.flat())];
const lawLabels = [...new Set(laws.flatMap(([, labels]) => labels))];
const requestedForms = [
    ['integer', Scope.IntegerNumbers], ['fraction', Scope.FractionNumbers], ['decimal', Scope.DecimalNumbers]
] as const;

// Added numeric annotations complete a requested strategy. They do not turn a
// request for a law alone into that law plus subtraction, division, or a follow-up.
const resolveProfile = withLabelChoices(selectExactLabelSetMap(propertyProfiles), {
    kind: 'alternatives', alternatives: variants,
    weights: propertyProfiles.map(([, p]) => p.divisor === 'fraction' ? 1 / 3 : p.divisor === 'decimal' ? 2 / 3 : 1),
    restrictions: [
        ...laws.map(([law, labels]) => ({whenAll: labels,
            whenNone: lawLabels.filter(label => !labels.some(member => member === label)),
            alternatives: propertyProfiles.filter(([, profile]) => profile.law === law).map(([bundle]) => bundle)})),
        ...requestedForms.map(([form, label]) => ({whenAll: [label],
            alternatives: evaluatedProfiles.filter(([, profile]) => profile.form === form).map(([bundle]) => bundle)})),
        ...signs.map(([signed, label]) => ({whenAll: [label],
            alternatives: propertyProfiles.filter(([, profile]) => profile.signed === signed).map(([bundle]) => bundle)})),
        {whenAll: [Scope.RationalNumbers], whenNone: [Area.ArithmeticEvaluation],
            alternatives: signedRationalProfiles.map(([labels]) => labels)}
    ]
});

export const RationalPropertyRelationsGeneratorSchema = {
    profile: [supported, resolveProfile, variants]
} as const;
export type RationalPropertyRelationsGeneratorConfig = ConfigFromSchema<typeof RationalPropertyRelationsGeneratorSchema>;
export type PropertyStrategyProfile = NonNullable<RationalPropertyRelationsGeneratorConfig['profile']>;

export const spec: GeneratorSpec = {generatorId: 'rational-property-relations', generalLabels: []};
