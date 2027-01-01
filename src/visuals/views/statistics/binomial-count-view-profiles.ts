import {Area} from 'edugraph-ts';
import type {ViewCompatibilityRule} from '../../../types/compatibility.ts';

const focus = {
    model: [],
    mass: [Area.ProbabilityMassFunction],
    cumulative: [Area.CumulativeDistributionFunction],
    moments: [Area.ExpectedValue, Area.RandomVariableStandardDeviation],
    normal: [Area.NormalApproximation]
} as const;
type Focus = keyof typeof focus;
const distinctions: readonly Area[] = [...new Set(Object.values(focus).flat())];

export function selectBinomialCountFocus(admitted: readonly Focus[]): ViewCompatibilityRule {
    return {
        id: 'preserve-binomial-count-focus',
        dependencies: distinctions.flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]),
        predicate: context => admitted.some(key => {
            const expected = new Set<Area>(focus[key]);
            return distinctions.every(label => context.exact('target', label) === expected.has(label) &&
                context.exact('generator', label) === expected.has(label));
        })
    };
}
