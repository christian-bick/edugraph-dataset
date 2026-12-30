import {Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../lib/resolvers.ts';
import type {ViewCompatibilityRule} from '../../../types/compatibility.ts';

// Interpreting a sum or solving a story requires relating both amounts to one whole.
// Multiplication in these same views only counts equal copies of a supplied amount.
export const fractionReferenceSchema = {
    sharedWhole: [[Scope.SingleFrameOfReference], hasLabel(Scope.SingleFrameOfReference),
        [[], [Scope.SingleFrameOfReference]]]
} as const;

export const fractionReferenceRule: ViewCompatibilityRule = {
    id: 'fraction-interpretation-shared-whole',
    dependencies: [
        {scope: 'generator', label: Area.Addition},
        {scope: 'generator', label: Area.Subtraction},
        {scope: 'view', label: Scope.SingleFrameOfReference}
    ],
    predicate: labels => labels.exact('view', Scope.SingleFrameOfReference) ===
        (labels.exact('generator', Area.Addition) || labels.exact('generator', Area.Subtraction))
};
