import {Area, Scope} from 'edugraph-ts';
import {hasLabel, selectExactLabelSetMap} from '../../lib/resolvers.ts';
import {arithmeticOperations, resolvePropertyAwareOperation} from './helpers.ts';

export const arithmeticTripleLabels = [
    Scope.ThreeOperands,
    Scope.IntegerNumbers,
    Scope.Base10,
    Scope.NumbersWithoutNegatives
] as const;

export const arithmeticTripleSchema = {
    operation: [[...arithmeticOperations, Area.Sum], resolvePropertyAwareOperation],
    requireZero: [[Scope.NumbersWithZero, Scope.NumbersWithoutZero], hasLabel(Scope.NumbersWithZero),
        [[Scope.NumbersWithZero], [Scope.NumbersWithoutZero]]],
    useCommutativeLaw: [[Area.CommutativeLaw], hasLabel(Area.CommutativeLaw)],
    useAssociativeLaw: [[Area.AssociativeLaw], hasLabel(Area.AssociativeLaw)],
    useDistributiveLaw: [[Area.DistributiveLaw, Scope.SingleDigitSmallestOperand], selectExactLabelSetMap([
        [[], false],
        [[Area.DistributiveLaw], true],
        [[Area.DistributiveLaw, Scope.SingleDigitSmallestOperand], true]
    ] as const),
        [[], [Area.DistributiveLaw, Scope.SingleDigitSmallestOperand]]]
} as const;
