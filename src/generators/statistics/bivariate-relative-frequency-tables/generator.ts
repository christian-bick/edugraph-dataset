import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {BivariateRelativeFrequencyTableProblem} from '../../../types/problems.ts';
import {BivariateCategoricalDataGenerator} from '../bivariate-categorical-data/generator.ts';
import {BivariateRelativeFrequencyTablesGeneratorSchema, type BivariateRelativeFrequencyTablesGeneratorConfig} from './spec.ts';

export class BivariateRelativeFrequencyTablesGenerator implements ProblemGenerator<BivariateRelativeFrequencyTableProblem, BivariateRelativeFrequencyTablesGeneratorConfig> {
    type = 'statistics' as const;
    schema = BivariateRelativeFrequencyTablesGeneratorSchema;
    private readonly table = new BivariateCategoricalDataGenerator();

    generate() {
        const {data} = this.table.generate({measure: 'counts'});
        return {data: {table: data!}};
    }
}
