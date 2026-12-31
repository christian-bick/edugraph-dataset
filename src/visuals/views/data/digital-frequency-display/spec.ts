import {Ability, Area, Scope} from 'edugraph-ts';
import {random} from '../../../../lib/random.ts';
import {ontologyNeutral, selectExactLabelMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const editorAbilities = [Ability.ProcedureExecution, Ability.VisualArticulation];
const formatOptions = [
    [Scope.DataTable, 'table'],
    [Scope.BarGraph, 'bar'],
    [Scope.PictureGraph, 'picture']
] as const;
const incompatibleSourceAreas = [Area.Addition, Area.Subtraction, Area.ObjectSorting] as const;
const omittedCategoryIndices = [0, 1, 2] as const;

export const spec: ViewSpec = {
    viewId: 'digital-frequency-display',
    generalLabels: [Scope.DigitalTool, ...editorAbilities],
    compatibility: [
        requireTargetLabels('digital-frequency-construction', [Area.FrequencyDistribution, Scope.DigitalTool, ...editorAbilities]),
        {
            id: 'plain-source-frequencies',
            dependencies: incompatibleSourceAreas.map(label => ({scope: 'generator', label})),
            predicate: labels => incompatibleSourceAreas.every(label => !labels.has('generator', label))
        }
    ]
};

const chooseOmittedCategory = () => omittedCategoryIndices[Math.floor(random() * omittedCategoryIndices.length)];

export const DigitalFrequencyDisplayViewSchema = {
    format: [formatOptions.map(([label]) => label), selectExactLabelMap(formatOptions)],
    omittedCategoryIndex: ontologyNeutral(chooseOmittedCategory)
} as const;

export type DigitalFrequencyDisplayViewConfig = ConfigFromSchema<typeof DigitalFrequencyDisplayViewSchema>;
