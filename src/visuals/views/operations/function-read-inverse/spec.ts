import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'function-read-inverse',
    generalLabels: [Ability.InformationExtraction],
    compatibility: [requireTargetLabels('function-read-inverse', [Area.FunctionInversion, Ability.InformationExtraction])]
};
export const FunctionReadInverseViewSchema = {
    representation: [[Scope.GraphicalAlgebraicRepresentation, Scope.TabularAlgebraicRepresentation], selectExactLabelMap([
        [Scope.GraphicalAlgebraicRepresentation, 'graph'], [Scope.TabularAlgebraicRepresentation, 'table']
    ] as const)]
} as const;
export type FunctionReadInverseViewConfig = ConfigFromSchema<typeof FunctionReadInverseViewSchema>;
