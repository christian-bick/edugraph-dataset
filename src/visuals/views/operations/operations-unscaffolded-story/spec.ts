import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const abilities = [Ability.TextualReception, Ability.ProcedureExecution];

export const spec: ViewSpec = {
    viewId: 'operations-unscaffolded-story',
    generalLabels: [Scope.ArabicNumerals, ...abilities],
    compatibility: [requireTargetLabels('operations-unscaffolded-story', abilities)]
};

export const OperationsUnscaffoldedStoryViewSchema = {} as const;
export type OperationsUnscaffoldedStoryViewConfig = ConfigFromSchema<typeof OperationsUnscaffoldedStoryViewSchema>;
