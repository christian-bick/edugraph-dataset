import {Ability} from 'edugraph-ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'quantity-unit-chain',
    generalLabels: [Ability.ProcedureComposition, Ability.ProcedureExecution]
};

export const QuantityUnitChainViewSchema = {} as const;
export type QuantityUnitChainViewConfig = ConfigFromSchema<typeof QuantityUnitChainViewSchema>;
