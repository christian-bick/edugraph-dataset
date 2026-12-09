import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {PolynomialCoefficients} from '../../../types/polynomial-operation-problems.ts';
import type {PolynomialOperationProblem} from '../../../types/problems.ts';
import {combinePolynomials} from '../../../types/problem-guards/polynomial-operation.ts';
import {PolynomialOperationRelationsGeneratorSchema, type PolynomialOperationRelationsGeneratorConfig} from './spec.ts';

const id = 'polynomial-operation-relations';
const draw = (count: number) => Math.floor(random() * count);
const signed = () => (1 + draw(5)) * (draw(2) ? -1 : 1);
const operations = ['sum', 'difference', 'product'] as const;
const symbols = ['x', 't', 'u'] as const;

function operands(operation: PolynomialOperationProblem['operation']): [PolynomialCoefficients, PolynomialCoefficients] {
    if (operation === 'product') {
        const left: PolynomialCoefficients = draw(2) ? [signed(), signed()] : [signed(), 0, signed()];
        return [left, [signed(), signed()]];
    }
    const left: PolynomialCoefficients = [signed(), 0, signed()];
    const common = operation === 'sum' ? -left[2]! : left[2]!;
    if (draw(4) === 0) {
        const inverse: PolynomialCoefficients = operation === 'sum' ? [-left[0], 0, common] : left;
        return [left, inverse];
    }
    const right: PolynomialCoefficients = draw(2)
        ? [signed(), signed(), common] : [signed(), signed(), common, signed()];
    return [left, right];
}

export class PolynomialOperationRelationsGenerator implements ProblemGenerator<PolynomialOperationProblem, PolynomialOperationRelationsGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'arithmetic';
    readonly schema = PolynomialOperationRelationsGeneratorSchema;

    generate(config: PolynomialOperationRelationsGeneratorConfig): ProblemStub<PolynomialOperationProblem> {
        validateConfigFields(id, config, ['relation']);
        const relation = config.relation;
        const operation = relation === 'closure' ? operations[draw(operations.length)] : relation;
        if (operation !== 'sum' && operation !== 'difference' && operation !== 'product') {
            throw new GeneratorValidationError(id, 'Unknown polynomial relation.');
        }
        const [left, right] = operands(operation);
        const a = signed();
        const b = signed();
        return {data: {symbol: symbols[draw(symbols.length)]!, left, right, operation,
            result: combinePolynomials(left, right, operation), integerExamples: [a, b],
            integerResults: {sum: a + b, difference: a - b, product: a * b}}};
    }
}
