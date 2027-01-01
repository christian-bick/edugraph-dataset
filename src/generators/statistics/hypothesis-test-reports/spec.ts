import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const focuses = [
    [[Area.StatisticalHypotheses, Area.SignificanceLevel, Area.PValue], 'decision'],
    [[Area.TypeOneError, Area.TypeTwoError, Area.TestPower], 'errors']
] as const;
const bundles = focuses.map(([labels]) => labels);
export const spec: GeneratorSpec = {
    generatorId: 'hypothesis-test-reports',
    generalLabels: [Area.HypothesisTest]
};
export const HypothesisTestReportsGeneratorSchema = {
    focus: [bundles.flat(), selectExactLabelSetMap(focuses), bundles]
} as const;
export type HypothesisTestReportsGeneratorConfig = ConfigFromSchema<typeof HypothesisTestReportsGeneratorSchema>;
