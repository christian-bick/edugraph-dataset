import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {DirectProportionCovariationProblem} from '../../../types/problems.ts';
import {drawCovariationBackbone} from '../algebra-covariation-draw.ts';
import {DirectProportionRelationsGeneratorSchema, type DirectProportionRelationsGeneratorConfig} from './spec.ts';

const generatorId = 'direct-proportion-relations';

export class DirectProportionRelationsGenerator implements ProblemGenerator<DirectProportionCovariationProblem, DirectProportionRelationsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = DirectProportionRelationsGeneratorSchema;

    generate(config: DirectProportionRelationsGeneratorConfig): ProblemStub<DirectProportionCovariationProblem> {
        validateConfigFields(generatorId, config, ['relations']);
        if (config.relations !== 'direct-proportion') throw new GeneratorValidationError(generatorId, 'Choose the exact direct proportion profile.');
        const backbone = drawCovariationBackbone('direct-proportion');
        const [origin, unit, comparison] = backbone.table;
        return {data: {
            ...backbone,
            selectedRelations: [],
            directProportion: {originRowId: origin.rowId, unitRowId: unit.rowId, comparisonRowId: comparison!.rowId}
        }};
    }
}
