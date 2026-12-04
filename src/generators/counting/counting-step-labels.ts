import {Area, Scope} from 'edugraph-ts';

export function countingStepLabels(step: 1 | 10 | 100) {
    const domain = [Scope.IntegerNumbers, Scope.Base10];
    if (step === 1) return [Area.NumerationWithIntegers, Scope.StepsOf1, ...domain,
        Scope.NumbersWithoutZero, Scope.NumbersWithoutNegatives];
    return [Area.NumerationWithIntegers, ...domain, Scope.NumbersWithoutNegatives,
        step === 10 ? Scope.StepsOf10 : Scope.StepsOf100, Scope.TwoOperands];
}
