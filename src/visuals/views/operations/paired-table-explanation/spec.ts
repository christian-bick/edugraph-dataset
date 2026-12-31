import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const abilities = [Ability.VisualReception, Ability.Interpretation, Ability.TextualArticulation];

export const spec: ViewSpec = {
    viewId: 'paired-table-explanation',
    generalLabels: [Scope.ArabicNumerals, Scope.TabularAlgebraicRepresentation, ...abilities],
    compatibility: [
        requireTargetLabels('paired-table-explanation', [Area.NumericFunction, Scope.TabularAlgebraicRepresentation, ...abilities])
    ]
};

export const PairedTableExplanationViewSchema = {} as const;
export type PairedTableExplanationViewConfig = ConfigFromSchema<typeof PairedTableExplanationViewSchema>;
