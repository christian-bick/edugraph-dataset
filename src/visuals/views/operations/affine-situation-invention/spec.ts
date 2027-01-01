import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'affine-situation-invention';
const taskLabels = [Scope.SymbolicAlgebraicRepresentation, Scope.VerbalAlgebraicRepresentation,
    Ability.ConceptSpecification, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId,
    generalLabels: taskLabels,
    compatibility: [requireTargetLabels(viewId, [Area.AffineExpressionDependence, Area.AverageRateOfChange,
        Area.ConstantTerm, ...taskLabels])]
};
export const AffineSituationInventionViewSchema = {} as const;
export type AffineSituationInventionViewConfig = ConfigFromSchema<typeof AffineSituationInventionViewSchema>;
