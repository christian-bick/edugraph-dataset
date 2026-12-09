import {Ability} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const labels = [Ability.ConceptClassification];
export const spec: ViewSpec = {
    viewId: 'plane-isometry-classification',
    generalLabels: labels,
    compatibility: [requireTargetLabels('plane-isometry-classification', labels)]
};
export const PlaneIsometryClassificationViewSchema = {} as const;
export type PlaneIsometryClassificationViewConfig = ConfigFromSchema<typeof PlaneIsometryClassificationViewSchema>;
