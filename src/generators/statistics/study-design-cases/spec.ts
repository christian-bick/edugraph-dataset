import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const designs = [Area.SamplingDesign, Area.RandomizedExperiment, Area.ObservationalStudy] as const;
const profiles = [
    [[Area.AssociationAndCausation], 'association'],
    [[Area.SampleSurvey, ...designs], 'study-types'],
    [designs, 'randomization']
] as const;
const elicited = [Area.AssociationAndCausation, Area.SampleSurvey, Area.RandomizedExperiment, Area.ObservationalStudy];
export const spec: GeneratorSpec = {
    generatorId: 'study-design-cases',
    generalLabels: [],
    compatibility: [
        {
            id: 'elicited-study-design-concepts',
            dependencies: elicited.flatMap(label => [
                {scope: 'target' as const, label},
                {scope: 'generator' as const, label}
            ]),
            predicate: labels => elicited.every(label => labels.exact('target', label) === labels.exact('generator', label))
        }
    ]
};
export const StudyDesignCasesGeneratorSchema = {
    focus: [
        [...new Set(profiles.flatMap<string>(([set]) => set))],
        selectExactLabelSetMap(profiles),
        profiles.map(([set]) => set)
    ]
} as const;
export type StudyDesignCasesGeneratorConfig = ConfigFromSchema<typeof StudyDesignCasesGeneratorSchema>;
