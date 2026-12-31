import {Area, Scope} from 'edugraph-ts';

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

// Evaluation follows addition and multiplication laws without a preceding inverse rewrite.
const evaluationLaws = laws.filter(([, labels]) =>
    !labels.some(label => label === Area.Subtraction || label === Area.Division));
const evaluatedProfiles = evaluationLaws.flatMap(([law, labels]) => forms.flatMap(([form, numericLabels]) =>
    signs.map(([signed, sign]) => [[...labels, Area.ArithmeticEvaluation, Scope.MultiStep, ...numericLabels,
        sign, Scope.NumbersWithoutZero, Scope.ThreeOperands], {law, form, signed, divisor: undefined}] as const)));

export const propertyProfiles = [...signedRationalProfiles, ...evaluatedProfiles];
export const variants = propertyProfiles.map(([labels]) => labels);
export const weights = propertyProfiles.map(([, {divisor}]) =>
    divisor === 'fraction' ? 1 / 3 : divisor === 'decimal' ? 2 / 3 : 1);

export const lawLabels = [...new Set(laws.flatMap(([, labels]) => labels))];
export const byLaw = laws.map(([law, labels]) => ({
    labels, alternatives: propertyProfiles.filter(([, profile]) => profile.law === law).map(([bundle]) => bundle)
}));

// A request for fractions selects the evaluated proper-fraction form.
const requestedForms = [
    ['integer', Scope.IntegerNumbers], ['fraction', Scope.FractionNumbers], ['decimal', Scope.DecimalNumbers]
] as const;
export const byForm = requestedForms.map(([form, label]) => ({
    label, alternatives: evaluatedProfiles.filter(([, profile]) => profile.form === form).map(([bundle]) => bundle)
}));
export const bySign = signs.map(([signed, label]) => ({
    label, alternatives: propertyProfiles.filter(([, profile]) => profile.signed === signed).map(([bundle]) => bundle)
}));
export const signedRationalChoices = signedRationalProfiles.map(([labels]) => labels);
