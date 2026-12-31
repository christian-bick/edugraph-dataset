import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.DigitalGeometryTool, Ability.ProcedureComposition, Ability.ProcedureExecution];

export const spec: ViewSpec = {
    viewId: 'measure-digital-procedure',
    generalLabels: claims,
    compatibility: [requireTargetLabels('record-a-digital-measurement-procedure', claims)]
};

export const MeasureDigitalProcedureViewSchema = {} as const;
export type MeasureDigitalProcedureViewConfig = ConfigFromSchema<typeof MeasureDigitalProcedureViewSchema>;
