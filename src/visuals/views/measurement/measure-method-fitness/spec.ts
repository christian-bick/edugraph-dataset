import {Ability} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const abilities = [Ability.ProcedureApplicability, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId: 'measure-method-fitness',
    generalLabels: abilities,
    compatibility: [requireTargetLabels('justify-measurement-method-fitness', abilities)]
};

export const MeasureMethodFitnessViewSchema = {} as const;
export type MeasureMethodFitnessViewConfig = ConfigFromSchema<typeof MeasureMethodFitnessViewSchema>;
