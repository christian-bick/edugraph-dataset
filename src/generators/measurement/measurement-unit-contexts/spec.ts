import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const repeatable = [Area.Iteration, Scope.IntegerNumbers] as const;
const scalar = [Area.UnitScaleRelation, Scope.MultipleFramesOfReference, Scope.IntegerNumbers] as const;
const profiles = [
    [[...repeatable, Area.MeasuringLength, Scope.SegmentScale, Scope.CentimeterScale, Scope.NumbersSmaller100], 'strips'],
    [[...repeatable, Area.Square, Scope.TileScale, Scope.SquareCentimeterScale, Scope.NumbersSmaller100], 'tiles'],
    [[...repeatable, Area.MeasuringVolume, Area.Cube, Scope.CubeScale, Scope.CubicCentimeterScale, Scope.NumbersSmaller1000], 'cubes'],
    [[...scalar, Area.MeasuringLength, Scope.MeterScale, Scope.CentimeterScale, Scope.NumbersSmaller1000], 'length'],
    [[...scalar, Area.MeasuringTime, Scope.HourIntervals, Scope.MinuteIntervals, Scope.NumbersSmaller1000], 'duration'],
    [[...scalar, Area.MeasuringWeight, Scope.KilogramScale, Scope.GramScale, Scope.NumbersSmaller10000], 'mass'],
    [[...scalar, Area.MeasuringVolume, Scope.LiquidVolumes, Scope.LiterScale, Scope.MilliliterScale, Scope.NumbersSmaller10000], 'capacity'],
    [[...scalar, Scope.Euro, Scope.MajorDenomination, Scope.HundredthDenomination, Scope.NumbersSmaller1000], 'price'],
    [[...scalar, Scope.SquareMeterScale, Scope.SquareCentimeterScale, Scope.NumbersSmaller100000], 'area'],
    [[...scalar, Area.MeasuringVolume, Scope.CubicMeterScale, Scope.CubicCentimeterScale, Scope.NumbersSmaller10000000], 'volume'],
    [[Area.UnitScaleRelation, Area.Angle, Scope.MultipleFramesOfReference, Scope.DegreeScale,
        Scope.FractionNumbers, Scope.ProperFractions, Scope.NumbersSmaller1000], 'angle']
] as const;
const bundles = profiles.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'measurement-unit-contexts',
    generalLabels: [Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero],
    compatibility: [{
        id: 'named-unit-choice-profile',
        dependencies: [
            ...[Area.Iteration, Area.UnitScaleRelation].map(label => ({scope: 'target' as const, label})),
            ...[Area.Iteration, Area.UnitScaleRelation].map(label => ({scope: 'generator' as const, label}))
        ],
        predicate: labels => [Area.Iteration, Area.UnitScaleRelation].some(area =>
            labels.exact('target', area) && labels.exact('generator', area))
    }]
};
export const MeasurementUnitContextsGeneratorSchema = {
    profile: [[...new Set(bundles.flat())], selectExactLabelSetMap(profiles), bundles]
} as const;
export type MeasurementUnitContextsGeneratorConfig = ConfigFromSchema<typeof MeasurementUnitContextsGeneratorSchema>;
