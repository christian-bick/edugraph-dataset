import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ChartSourceRangeProblem} from '../../../types/chart-source-range.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {type ChartSourceRangesGeneratorConfig, ChartSourceRangesGeneratorSchema} from './spec.ts';

const integer = (low: number, high: number): number => low + Math.floor(random() * (high - low + 1));
const contexts = [['Art', 'Chess', 'Drama', 'Sports'], ['Walk', 'Bus', 'Bike', 'Car'], ['Apples', 'Pears', 'Plums', 'Grapes']] as const;
const topics = ['Club preferences', 'Ways of getting to school', 'Fruit selected at lunch'] as const;

export class ChartSourceRangesGenerator implements ProblemGenerator<ChartSourceRangeProblem, ChartSourceRangesGeneratorConfig> {
    type = 'statistics' as const;
    schema = ChartSourceRangesGeneratorSchema;

    generate(config: ChartSourceRangesGeneratorConfig): ProblemStub<ChartSourceRangeProblem> {
        validateConfigFields('chart-source-ranges', config, ['source']);
        const {source} = config;
        const kind = 'chart-source-range' as const;
        if (source === 'observations') {
            const start = integer(12, 19);
            const offsets = [8, 2, 0, 6, 8, 12, 4, integer(0, 12)];
            return {data: {kind, source, topic: 'Plant heights in one tray', labelHeading: 'Plant', valueHeading: 'Height (cm)',
                rows: offsets.map((offset, index) => ({label: String(index + 1), value: start + offset}))}};
        }
        if (source === 'series') {
            const day = integer(1, 21), value = integer(10, 20);
            const values = [value, value + 1, value - 2, value + 4, value + 2, value + integer(3, 7)];
            return {data: {kind, source, topic: 'Noon temperatures', labelHeading: 'Date', valueHeading: 'Temperature (°C)',
                rows: values.map((value, index) => ({label: `May ${day + index}`, value}))}};
        }
        if (source === 'categories') {
            const context = integer(0, 2);
            return {data: {kind, source, topic: topics[context]!, labelHeading: 'Category', valueHeading: 'Count',
                rows: contexts[context]!.map(label => ({label, value: integer(2, 9)}))}};
        }
        throw new GeneratorValidationError('chart-source-ranges', 'Choose recorded observations, category counts or a dated series.');
    }
}
