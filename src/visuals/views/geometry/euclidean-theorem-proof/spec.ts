import {Ability, Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const proofLabels = [Scope.DirectProof, Ability.DeductiveReasoning, Ability.TextualArticulation];
export const spec: ViewSpec = {viewId: 'euclidean-theorem-proof', generalLabels: proofLabels,
    compatibility: [
        requireTargetLabels('direct-written-euclidean-proof', proofLabels),
        {id: 'digital-diameter-construction-proof',
            dependencies: [{scope: 'view', label: Scope.DigitalGeometryTool}, {scope: 'generator', label: Area.DiameterAngleTheorem},
                {scope: 'generator', label: Area.TangentRadiusRelation}],
            predicate: context => !context.exact('view', Scope.DigitalGeometryTool)
                || context.exact('generator', Area.DiameterAngleTheorem) && context.exact('generator', Area.TangentRadiusRelation)}
    ]};
export const EuclideanTheoremProofViewSchema = {
    digitalGeometry: [[Scope.DigitalGeometryTool], hasLabel(Scope.DigitalGeometryTool)]
} as const;
export type EuclideanTheoremProofViewConfig = ConfigFromSchema<typeof EuclideanTheoremProofViewSchema>;
