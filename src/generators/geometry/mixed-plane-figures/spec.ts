import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[], 'step'], [[Area.Triangle], 'roof'], [[Area.HalfCircle, Area.Pi], 'cap'],
    [[Area.Triangle, Area.HalfCircle, Area.Pi], 'roof-and-cap']
] as const;
const choices = profiles.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'mixed-plane-figures',
    generalLabels: [Area.Addition, Area.Rectangle, Area.ShapeDecomposition, Scope.RealNumbers,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.NumbersSmaller1000,
        Scope.MultipleOperands, Scope.Base10]
};

export const MixedPlaneFiguresGeneratorSchema = {
    figure: [[...new Set(choices.flat())], selectExactLabelSetMap(profiles), choices]
} as const;
export type MixedPlaneFiguresGeneratorConfig = ConfigFromSchema<typeof MixedPlaneFiguresGeneratorSchema>;
