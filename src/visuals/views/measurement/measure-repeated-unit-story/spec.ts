import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'measure-repeated-unit-story',
    generalLabels: [Scope.ArabicNumerals, Ability.ProcedureExecution, Ability.TextualReception],
    compatibility: [requireTargetLabels('convert-repeated-units-in-a-story', [
        Area.Iteration, Area.UnitScaleRelation, Ability.ProcedureExecution, Ability.TextualReception
    ])]
};

export const MeasureRepeatedUnitStoryViewSchema = {} as const;
export type MeasureRepeatedUnitStoryViewConfig = ConfigFromSchema<typeof MeasureRepeatedUnitStoryViewSchema>;
