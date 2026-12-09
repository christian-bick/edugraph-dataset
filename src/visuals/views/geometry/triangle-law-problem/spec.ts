import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.ProcedureExecution];
export const spec: ViewSpec = {
    viewId: 'triangle-law-problem',
    generalLabels: claims,
    compatibility: [requireTargetLabels('triangle-law-problem', [...claims]), {
        id: 'sine-or-cosine-law',
        dependencies: [Area.LawOfSines, Area.LawOfCosines].map(label => ({scope: 'target' as const, label})),
        predicate: context => context.exact('target', Area.LawOfSines) || context.exact('target', Area.LawOfCosines)
    }]
};
export const TriangleLawProblemViewSchema = {} as const;
export type TriangleLawProblemViewConfig = ConfigFromSchema<typeof TriangleLawProblemViewSchema>;
