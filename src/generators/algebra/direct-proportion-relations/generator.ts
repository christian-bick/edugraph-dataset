import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {DirectProportionCovariationProblem, LegacyDirectProportionCovariationProblem} from '../../../types/problems.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {drawCovariationBackbone} from '../algebra-covariation-draw.ts';
import {DirectProportionRelationsGeneratorSchema, type DirectProportionRelationsGeneratorConfig} from './spec.ts';

const generatorId = 'direct-proportion-relations';

export class DirectProportionRelationsGenerator implements ProblemGenerator<DirectProportionCovariationProblem, DirectProportionRelationsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = DirectProportionRelationsGeneratorSchema;

    generate(config: {relations: 'direct-proportion'}): ProblemStub<LegacyDirectProportionCovariationProblem>;
    generate(config: DirectProportionRelationsGeneratorConfig): ProblemStub<DirectProportionCovariationProblem>;
    generate(config: DirectProportionRelationsGeneratorConfig): ProblemStub<DirectProportionCovariationProblem> {
        validateConfigFields(generatorId, config, ['relations']);
        if (config.relations === 'signed-proportional-line') {
            const numerator = Math.floor(random() * 7) - 3;
            const denominator = random() < 0.5 ? 1 : 2;
            const length = 2 + Math.floor(random() * 2);
            const run = denominator * length;
            const rise = numerator * length;
            return {data: {
                kind: 'signed-proportional-line',
                slope: makeSignedRational(numerator, denominator),
                origin: {x: 0, y: 0},
                comparison: {x: run, y: rise},
                run, rise,
                extent: Math.max(run, Math.abs(rise), 3) + 1
            }};
        }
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
