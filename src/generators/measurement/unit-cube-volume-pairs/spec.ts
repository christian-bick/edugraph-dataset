import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';

const profiles = [
    [[Area.NumericEquality, Scope.Equal], 'equal'], [[Area.NumericInequality, Scope.Greater], 'greater'],
    [[Area.NumericInequality, Scope.Less], 'less']
] as const;
const choices = profiles.map(([labels]) => labels);
const comparisonLabels = [...new Set(choices.flat())];

export const spec: GeneratorSpec = {
    generatorId: 'unit-cube-volume-pairs',
    generalLabels: [Area.MeasuringVolume, Area.Cube, Area.Numeration, Scope.CubeScale, Scope.IntegerNumbers,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.NumbersSmaller20, Scope.Base10],
    compatibility: [generatorLabelRule('requires-comparison-relation', comparisonLabels,
        selected => choices.some(labels => labels.every(selected)))]
};

export const UnitCubeVolumePairsGeneratorSchema = {
    relation: [comparisonLabels, selectExactLabelSetMap(profiles), choices]
} as const;
export type UnitCubeVolumePairsGeneratorConfig = ConfigFromSchema<typeof UnitCubeVolumePairsGeneratorSchema>;
