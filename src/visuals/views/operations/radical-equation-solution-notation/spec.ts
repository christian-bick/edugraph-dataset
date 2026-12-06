import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'radical-equation-solution-notation',
    generalLabels: [Ability.Formalization],
    compatibility: [requireTargetLabels('radical-equation-solution-notation', [Area.Root, Area.EquationSolving, Ability.Formalization])]
};

export const RadicalEquationSolutionNotationViewSchema = {} as const;
export type RadicalEquationSolutionNotationViewConfig = ConfigFromSchema<typeof RadicalEquationSolutionNotationViewSchema>;
