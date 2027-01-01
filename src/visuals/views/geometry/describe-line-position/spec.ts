import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const relations = [Area.ParallelismRelation, Area.PerpendicularityRelation, Area.IntersectionRelation];
const claims = [Ability.SpatialInterpretation, Ability.TextualArticulation];

export const spec: ViewSpec = {
    viewId: 'describe-line-position',
    generalLabels: claims,
    compatibility: [requireTargetLabels('describe-two-lines', [Area.Line, ...claims]), {
        id: 'named-line-position-evidence',
        dependencies: [
            ...relations.flatMap(label => [{scope: 'generator' as const, label}, {scope: 'target' as const, label}]),
            ...[Area.Line, Area.Plane, Area.RightAngle].map(label => ({scope: 'generator' as const, label}))
        ],
        predicate: labels => labels.exact('generator', Area.Line) && !labels.exact('generator', Area.Plane)
            && !labels.exact('generator', Area.RightAngle)
            && relations.some(label => labels.exact('target', label) && labels.exact('generator', label))
    }]
};

export const DescribeLinePositionViewSchema = {} as const;
export type DescribeLinePositionViewConfig = ConfigFromSchema<typeof DescribeLinePositionViewSchema>;
