import {Ability, Scope} from 'edugraph-ts';
import {ConfigFromSchema} from '../../../../types/schema.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'measurement-word-problem-same-unit',
    generalLabels: [Ability.TextualReception, Scope.ArabicNumerals, Scope.Base10]
};

export const MeasurementWordProblemSameUnitViewSchema = {} as const;

export type MeasurementWordProblemViewConfig = ConfigFromSchema<
    typeof MeasurementWordProblemSameUnitViewSchema
>;
