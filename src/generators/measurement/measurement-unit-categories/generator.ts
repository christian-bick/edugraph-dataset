import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {type StandardUnitCategoryProblem, standardUnitsByCategory} from '../../../types/standard-unit-categories.ts';
import {type MeasurementUnitCategoriesGeneratorConfig, MeasurementUnitCategoriesGeneratorSchema} from './spec.ts';

const GENERATOR_ID = 'measurement-unit-categories';

export class MeasurementUnitCategoriesGenerator implements ProblemGenerator<StandardUnitCategoryProblem, MeasurementUnitCategoriesGeneratorConfig> {
    type: AbstractProblem['type'] = 'measurement';
    schema = MeasurementUnitCategoriesGeneratorSchema;

    generate(config: MeasurementUnitCategoriesGeneratorConfig): ProblemStub<StandardUnitCategoryProblem> {
        validateConfigFields(GENERATOR_ID, config, ['category']);
        const {category} = config;
        if (typeof category !== 'string' || !Object.hasOwn(standardUnitsByCategory, category)) {
            throw new GeneratorValidationError(GENERATOR_ID, 'Choose a supported standard unit category.');
        }

        const value = 6 + Math.floor(random() * 4);
        const candidateUnits = Object.entries(standardUnitsByCategory).flatMap(([group, units]) =>
            group === category ? [...units] : [units[Math.floor(random() * units.length)]!]);
        return {data: {kind: 'standard-unit-category', category, value, candidateUnits}};
    }
}
