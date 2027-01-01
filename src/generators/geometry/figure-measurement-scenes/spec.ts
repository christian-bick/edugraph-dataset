import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {type ConfigFromSchema, withLabelChoices} from '../../../types/schema.ts';

const ratios = [[Area.Sine, 'sine'], [Area.Cosine, 'cosine'], [Area.Tangent, 'tangent']] as const;
const profiles = [
    [[Area.LengthCalculation, Area.PythagoreanTheorem], {method: 'pythagorean', goal: 'length'}],
    [[Area.LengthCalculation, Area.SimilarityRelation], {method: 'similarity', goal: 'length'}],
    [[Area.AngleCalculation, Area.SimilarityRelation, Scope.DegreeScale], {method: 'similarity', goal: 'angle'}],
    ...ratios.flatMap(([label, ratio]) => [
        [[Area.LengthCalculation, label, Scope.DegreeScale], {method: 'trigonometry', ratio, goal: 'length'}],
        [[Area.AngleCalculation, label, Scope.DegreeScale], {method: 'trigonometry', ratio, goal: 'angle'}]
    ] as const)
] as const;
const choices = profiles.map(([labels]) => labels);
const resolveScene = selectExactLabelSetMap(profiles);
withLabelChoices(resolveScene, {...resolveScene.labelChoices!, relation: 'capability'});

export const spec: GeneratorSpec = {
    generatorId: 'figure-measurement-scenes', generalLabels: [Area.RightTriangle, Scope.CentimeterScale]
};

export const FigureMeasurementScenesGeneratorSchema = {
    scene: [[...new Set(choices.flat())], resolveScene, choices]
} as const;
export type FigureMeasurementScenesGeneratorConfig = ConfigFromSchema<typeof FigureMeasurementScenesGeneratorSchema>;
