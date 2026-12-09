import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'function-restrict-domain',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.ConceptSpecification],
    compatibility: [requireTargetLabels('function-restrict-domain', [Area.FunctionDomain, Area.OneToOneFunction, Ability.ConceptSpecification])]
};
export const FunctionRestrictDomainViewSchema = {} as const;
export type FunctionRestrictDomainViewConfig = ConfigFromSchema<typeof FunctionRestrictDomainViewSchema>;
