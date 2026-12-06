import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'scientific-magnitude-factor',
    generalLabels: [Scope.ScientificExponentNotation, Scope.Base10, Scope.TwoOperands, Ability.ProcedureExecution],
    compatibility: [
        requireTargetLabels('scientific-magnitude-factor-request', [Area.NumericApproximation, Area.Division]),
        {
            id: 'scientific-magnitude-factor-support',
            dependencies: [{scope: 'generator', label: Area.NumericApproximation}, {scope: 'generator', label: Area.Division}],
            predicate: context => context.exact('generator', Area.NumericApproximation) && context.exact('generator', Area.Division)
        }
    ]
};
export const ScientificMagnitudeFactorViewSchema = {} as const;
export type ScientificMagnitudeFactorViewConfig = ConfigFromSchema<typeof ScientificMagnitudeFactorViewSchema>;
