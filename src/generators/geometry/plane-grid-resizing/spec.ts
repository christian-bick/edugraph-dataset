import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'plane-grid-resizing',
    generalLabels: [
        Area.ShapeResizingConservation, Area.ProportionalScaling, Scope.Base10,
        Scope.NumbersSmaller10, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero
    ]
};

const factors = [[Scope.IntegerNumbers, 2], [Scope.UnitFractions, 0.5]] as const;

export const PlaneGridResizingGeneratorSchema = {
    factor: [factors.map(([label]) => label), selectExactLabelMap(factors), factors.map(([label]) => [label])]
} as const;
export type PlaneGridResizingGeneratorConfig = ConfigFromSchema<typeof PlaneGridResizingGeneratorSchema>;
