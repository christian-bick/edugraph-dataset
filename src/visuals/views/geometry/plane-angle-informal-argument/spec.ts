import {Ability, Area} from 'edugraph-ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'plane-angle-informal-argument',
    generalLabels: [Ability.DeductiveReasoning, Ability.TextualArticulation],
    compatibility: [{
        id: 'interpret-given-angle-theorem',
        description: 'This projection starts from a given angle theorem construction. Converse and linear-pair proofs start from angle facts.',
        dependencies: [Area.Line, Area.ParallelismRelation, Area.PerpendicularityRelation].map(label => ({scope: 'generator' as const, label})),
        predicate: context => !(context.exact('generator', Area.Line) &&
            (context.exact('generator', Area.ParallelismRelation) || context.exact('generator', Area.PerpendicularityRelation)))
    }]
};
export const PlaneAngleInformalArgumentViewSchema = {} as const;
export type PlaneAngleInformalArgumentViewConfig = ConfigFromSchema<typeof PlaneAngleInformalArgumentViewSchema>;
