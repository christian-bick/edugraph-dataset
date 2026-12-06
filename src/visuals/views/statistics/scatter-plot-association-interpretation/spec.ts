import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const capabilities = [Scope.ScatterPlot, Ability.Interpretation];
export const spec: ViewSpec = {
    viewId: 'scatter-plot-association-interpretation',
    generalLabels: capabilities,
    compatibility: [requireTargetLabels('describe-paired-measurement-pattern', [Area.QualitativeBivariateAssociation, ...capabilities])]
};
export const ScatterPlotAssociationInterpretationViewSchema = {} as const;
export type ScatterPlotAssociationInterpretationViewConfig = ConfigFromSchema<typeof ScatterPlotAssociationInterpretationViewSchema>;
