import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const displays = [
    [[Area.CoordinateAxes, Scope.CartesianCoordinateSystem], 'coordinate-axis'],
    [[Area.FrequencyDistribution, Scope.BarGraph], 'bar-graph']
] as const;
const features = [
    [[Scope.StepMagnitude], 'increment'],
    [[Area.DisplayReferenceValue], 'reference']
] as const;
const displayLabels = displays.map(([labels]) => labels);
const featureLabels = features.map(([labels]) => labels);

export const spec: GeneratorSpec = {generatorId: 'quantitative-display-scales', generalLabels: []};
export const QuantitativeDisplayScalesGeneratorSchema = {
    display: [displayLabels.flat(), selectExactLabelSetMap(displays), displayLabels],
    feature: [featureLabels.flat(), selectExactLabelSetMap(features), featureLabels]
} as const;
export type QuantitativeDisplayScalesGeneratorConfig = ConfigFromSchema<typeof QuantitativeDisplayScalesGeneratorSchema>;
