import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema} from '../../../types/schema.ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import {measurementOperationRelationScopes} from '../measurement-operation-relations.ts';

// The shortest value is k + 1/8; the longest is the whole k + 2.
// A single fractional operand cannot establish a numerator/denominator relation.
// Equal weights retain the original unit law while applying exact guards in direct/planned entry.
const resolveUnit = selectWeightedLabelSetMap([
    [[Scope.InchScale], 'in', 1], [[Scope.CentimeterScale], 'cm', 1]
] as const, {restrictions: measurementOperationRelationScopes.map(label => ({whenAll: [label], alternatives: []}))});

export const spec: GeneratorSpec<typeof MeasurementExtremaGeneratorSchema> = {
    generatorId: 'measurement-extrema',
    // Every required dataset has whole measurements and mixed measurements in halves,
    // quarters and eighths; the assessed eighth-unit increment supplies UnitFractions.
    generalLabels: [Area.StatisticalVariable, Scope.SingleFrameOfReference, Scope.IntegerNumbers,
        Scope.MixedNumbers, Scope.UnitFractions, Scope.HalfFractions, Scope.QuarterFractions, Scope.EighthFractions]
};

export const MeasurementExtremaGeneratorSchema = {
    unitScale: [[Scope.InchScale, Scope.CentimeterScale], resolveUnit],
    operation: [[Area.Addition, Area.Subtraction], selectExactLabelMap([
        [Area.Addition, 'addition'], [Area.Subtraction, 'subtraction']
    ] as const)]
} as const;
export type MeasurementExtremaGeneratorConfig = ConfigFromSchema<typeof MeasurementExtremaGeneratorSchema>;
