import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {RationalOperationContextProblem} from '../../../types/problems.ts';
import {orderedContextMetadata} from '../ordered-context-helpers.ts';
import {makeSignedRational} from '../signed-rational-helpers.ts';
import {rateDomains, RationalOperationContextsGeneratorSchema, type RationalOperationContextsGeneratorConfig} from './spec.ts';

const generatorId = 'rational-operation-contexts';
const measurementContexts = ['temperature', 'elevation'] as const;
const additionContexts = [...measurementContexts, 'balance'] as const;
const quarterStarts = [-10, -6, -3, -1, 1, 3, 6, 10];
const quarterChanges = [-5, -3, -2, -1, 1, 2, 3, 5];
const additionFrames = quarterStarts.flatMap(start => quarterChanges
    .filter(change => (start < 0 || change < 0) && start + change !== 0)
    .map(change => ({start, change, end: start + change})));
const draw = <Value>(values: readonly Value[]): Value => values[Math.floor(random() * values.length)]!;

export class RationalOperationContextsGenerator
    implements ProblemGenerator<RationalOperationContextProblem, RationalOperationContextsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = RationalOperationContextsGeneratorSchema;

    generate(config: RationalOperationContextsGeneratorConfig): ProblemStub<RationalOperationContextProblem> {
        validateConfigFields(generatorId, config, ['operation']);
        const {operation} = config;
        if (operation === 'addition') {
            const contextKind = draw(additionContexts);
            const frame = draw(additionFrames);
            const start = makeSignedRational(frame.start, 4);
            const change = makeSignedRational(frame.change, 4);
            const end = makeSignedRational(frame.end, 4);
            const context = orderedContextMetadata(contextKind);
            return {data: {kind: 'rational-operation-context', operation, context, start, change, end}};
        }
        if (!operation || !Object.hasOwn(rateDomains, operation)) {
            throw new GeneratorValidationError(generatorId, 'Choose addition, multiplication, or division.');
        }
        const contextKind = draw(measurementContexts);
        const {rate: rateTicks, hours: hoursTicks} = draw(rateDomains[operation]);
        const rate = makeSignedRational(rateTicks, 4);
        const elapsedHours = makeSignedRational(hoursTicks, 2);
        const change = makeSignedRational(rateTicks * hoursTicks, 8);
        const context = orderedContextMetadata(contextKind);
        return {data: {kind: 'rational-operation-context', operation: operation === 'multiplication' ? operation : 'division',
            context, rate, elapsedHours, change}};
    }
}
