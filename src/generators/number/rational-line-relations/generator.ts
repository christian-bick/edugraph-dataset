import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {RationalLineRelationProblem} from '../../../types/problems.ts';
import {makeSignedRationalAxis, makeSignedRationalLocation} from '../signed-rational-axis-helpers.ts';
import {absoluteSignedRational, makeSignedRational, negateSignedRational} from '../signed-rational-helpers.ts';
import {axisRadius, framesByRelation} from './domain.ts';
import {RationalLineRelationsGeneratorSchema, type RationalLineRelationsGeneratorConfig} from './spec.ts';

const generatorId = 'rational-line-relations';

export class RationalLineRelationsGenerator implements ProblemGenerator<RationalLineRelationProblem, RationalLineRelationsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = RationalLineRelationsGeneratorSchema;

    generate(config: RationalLineRelationsGeneratorConfig): ProblemStub<RationalLineRelationProblem> {
        validateConfigFields(generatorId, config, ['relation']);
        const {relation} = config;
        if (relation !== 'directed-sum' && relation !== 'subtract-as-inverse') {
            throw new GeneratorValidationError(generatorId, 'Choose directed addition or subtraction as addition of the inverse.');
        }

        const frames = framesByRelation[relation];
        const {denominator, startTick, operandTick, endTick} = frames[Math.floor(random() * frames.length)]!;
        const axis = makeSignedRationalAxis(makeSignedRational(1, denominator), -axisRadius, axisRadius);
        const common = {
            kind: 'rational-line-relations' as const,
            axis,
            start: makeSignedRationalLocation(axis, startTick + axis.zeroIndex),
            end: makeSignedRationalLocation(axis, endTick + axis.zeroIndex)
        };
        const operand = makeSignedRational(operandTick, denominator);
        return {data: relation === 'directed-sum'
            ? {...common, relation, displacement: operand, magnitude: absoluteSignedRational(operand)}
            : {...common, relation, subtrahend: operand, inverse: negateSignedRational(operand)}
        };
    }
}
