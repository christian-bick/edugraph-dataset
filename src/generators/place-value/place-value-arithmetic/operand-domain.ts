import {Area, Scope} from 'edugraph-ts';
import {registerStaticResolver} from '../../../lib/static-resolvers.ts';
import {exactResolver, withLabelChoices} from '../../../types/schema.ts';

export const originalOperandConstraintLabels = [Scope.SingleDigitSmallestOperand,
    Scope.TwoDigitLargestOperand, Scope.MultiplesOf10] as const;
export const originalOperandLabels = [...originalOperandConstraintLabels,
    Area.Addition, Area.AdditionPlaceValuePartitioning, Area.Subtraction, Area.SubtractionPlaceValuePartitioning] as const;
const subtractionContext = [Area.Subtraction, Area.SubtractionPlaceValuePartitioning] as const;
type Selected = (label: string) => boolean;

/** Original mathematical domain constraints; completed width labels never select a sampler. */
export const originalOperandFlags = (selected: Selected) => {
    const subtraction = selected(Area.Subtraction) || selected(Area.SubtractionPlaceValuePartitioning);
    return {
        requireSingleDigitSmallest: !subtraction && selected(Scope.SingleDigitSmallestOperand) && selected(Scope.TwoDigitLargestOperand),
        requireTwoDigitLargest: !subtraction && selected(Scope.TwoDigitLargestOperand)
            && (selected(Scope.SingleDigitSmallestOperand) || selected(Scope.MultiplesOf10))
    };
};

// Bind only original operand constraints; operation is resolved context, already
// owned by its own schema field. An explicit Subtraction request must not create
// a different operand receipt from the same operation selected by a broad target.
// These flags still retain the native domain when a broad request completes to
// the same exact width. In particular general21 retains both operand orders.
export const resolveOriginalSingleDigit = registerStaticResolver(withLabelChoices(exactResolver(
    (labels: string[]) => originalOperandFlags(label => labels.includes(label)).requireSingleDigitSmallest
), {kind: 'target', contextLabels: subtractionContext, resolvedContext: true}));
export const resolveOriginalTwoDigit = registerStaticResolver(withLabelChoices(exactResolver(
    (labels: string[]) => originalOperandFlags(label => labels.includes(label)).requireTwoDigitLargest
), {kind: 'target', contextLabels: subtractionContext, resolvedContext: true}));

/** Retains the native source constraint independently of its semantic refinement. */
export const resolveOriginalMultipleOf10 = registerStaticResolver(withLabelChoices(exactResolver(
    (labels: string[]) => labels.includes(Scope.MultiplesOf10)
), {kind: 'target'}));
