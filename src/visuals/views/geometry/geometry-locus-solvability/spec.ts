import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const generalLabels = [Ability.DeductiveReasoning, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId: 'geometry-locus-solvability',
    generalLabels,
    compatibility: [requireTargetLabels('explain-when-loci-have-common-points', [
        Area.LocusIntersectionConstruction, Area.IntersectionRelation, Area.SolutionSet, Area.Circle, ...generalLabels
    ])]
};
export const GeometryLocusSolvabilityViewSchema = {} as const;
export type GeometryLocusSolvabilityViewConfig = ConfigFromSchema<typeof GeometryLocusSolvabilityViewSchema>;
