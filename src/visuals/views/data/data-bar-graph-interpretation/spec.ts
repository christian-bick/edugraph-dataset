import {Ability, Scope} from 'edugraph-ts';
import {ConfigFromSchema} from '../../../../types/schema.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';
import {barGraphCompatibility, BarGraphViewSchema} from '../bar-graph-spec.ts';

export const spec: ViewSpec = {
    viewId: 'data-bar-graph-interpretation',
    compatibility: [...barGraphCompatibility, {
        id: 'interpret-category-count-instead-of-tick-spacing',
        dependencies: [{scope: 'target', label: Scope.StepMagnitude}],
        predicate: labels => !labels.exact('target', Scope.StepMagnitude)
    }],
    generalLabels: [Scope.BarGraph, Ability.Interpretation]
};

export const DataBarGraphInterpretationViewSchema = BarGraphViewSchema;
export type DataBarGraphInterpretationViewConfig = ConfigFromSchema<typeof DataBarGraphInterpretationViewSchema>;
