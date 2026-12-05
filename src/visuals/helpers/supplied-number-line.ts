import {Ability, Area, Scope} from 'edugraph-ts';
import type {ViewCompatibilityRule} from '../../types/compatibility.ts';

/** Reading a supplied scale does not construct b equal intervals or iterate a unit length a times. */
export function suppliedNumberLinePositioning(id: string, contextLabels: readonly string[]): ViewCompatibilityRule {
    const positioning = [Area.NumerationWithFractions, Scope.Numberline, Ability.VisualArticulation];
    const fractionKinds = [Scope.UnitFractions, Scope.NonUnitFractions, Scope.ImproperFractions];
    return {
        id,
        dependencies: [...positioning, ...fractionKinds, ...contextLabels].map(label => ({scope: 'target', label})),
        predicate: labels => !positioning.every(label => labels.exact('target', label))
            || !fractionKinds.some(label => labels.exact('target', label))
            || contextLabels.some(label => labels.exact('target', label))
    };
}
