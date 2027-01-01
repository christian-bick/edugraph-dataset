import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'classify-angle-opening';
export const spec: ViewSpec = {
    viewId,
    generalLabels: [Ability.ConceptClassification],
    compatibility: [
        requireTargetLabels(viewId, [Area.ShapeClassification, Area.Angle, Scope.DegreeScale, Ability.ConceptClassification]),
        {id: 'marked-angle-opening',
            dependencies: [{scope: 'generator', label: Area.ShapeClassification}],
            predicate: context => context.exact('generator', Area.ShapeClassification)}
    ]
};
export const ClassifyAngleOpeningViewSchema = {} as const;
export type ClassifyAngleOpeningViewConfig = ConfigFromSchema<typeof ClassifyAngleOpeningViewSchema>;
