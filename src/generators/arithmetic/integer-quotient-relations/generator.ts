import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {IntegerQuotientRelationProblem} from '../../../types/problems.ts';
import {buildQuotientDomain, buildSignRelocation, domainFrames, negativeRoles, relocationFrames} from './domain.ts';
import {IntegerQuotientRelationsGeneratorSchema, type IntegerQuotientRelationsGeneratorConfig} from './spec.ts';

const generatorId = 'integer-quotient-relations';
const draw = <Value>(values: readonly Value[]): Value => values[Math.floor(random() * values.length)]!;

export class IntegerQuotientRelationsGenerator implements ProblemGenerator<
    IntegerQuotientRelationProblem, IntegerQuotientRelationsGeneratorConfig
> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = IntegerQuotientRelationsGeneratorSchema;

    generate(config: IntegerQuotientRelationsGeneratorConfig): ProblemStub<IntegerQuotientRelationProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        switch (config.profile) {
            case 'nonnegative-domain': return {data: buildQuotientDomain(draw(domainFrames), null)};
            case 'signed-domain': return {data: buildQuotientDomain(draw(domainFrames), draw(negativeRoles))};
            case 'relocate-sign': return {data: buildSignRelocation(draw(relocationFrames))};
            default: throw new GeneratorValidationError(generatorId, 'Choose an integer quotient domain or sign relocation profile.');
        }
    }
}
