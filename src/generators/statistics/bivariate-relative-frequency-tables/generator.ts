import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {BivariateRelativeFrequencyTableProblem} from '../../../types/problems.ts';
import {drawBivariateCategoricalTable} from '../bivariate-categorical-table-draw.ts';
import {BivariateRelativeFrequencyTablesGeneratorSchema, type BivariateRelativeFrequencyTablesGeneratorConfig} from './spec.ts';

export class BivariateRelativeFrequencyTablesGenerator implements ProblemGenerator<BivariateRelativeFrequencyTableProblem, BivariateRelativeFrequencyTablesGeneratorConfig> {
    type = 'statistics' as const;
    schema = BivariateRelativeFrequencyTablesGeneratorSchema;

    generate() {
        return {data: {table: drawBivariateCategoricalTable('counts')}};
    }
}
