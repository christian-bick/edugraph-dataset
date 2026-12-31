import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const taskAbilities = [Ability.TextualReception, Ability.ProcedureExecution];
export const spec: ViewSpec = {
    viewId: 'measure-approximate-result',
    generalLabels: [Scope.ArabicNumerals, ...taskAbilities],
    compatibility: [requireTargetLabels('measure-approximate-result', [Area.NumericApproximation, Scope.ProvidedMeasurement, ...taskAbilities])]
};

export const MeasureApproximateResultViewSchema = {} as const;
export type MeasureApproximateResultViewConfig = ConfigFromSchema<typeof MeasureApproximateResultViewSchema>;
