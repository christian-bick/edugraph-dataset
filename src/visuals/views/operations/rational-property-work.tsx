import {decimalNumeral} from '../../../types/problem-guards/coordinate.ts';
import type {ExactNumericValue, RationalPropertyRelationProblem, RationalPropertyTransformation} from '../../../types/problems.ts';
import {ExactNumericExpression, exactNumericValue} from './numerical-power-expression-format.tsx';

const reasons: Record<RationalPropertyTransformation, string> = {
    commutative: 'Use the commutative property to change the order.',
    associative: 'Use the associative property to change the grouping.',
    distributive: 'Use the distributive property to multiply each addend by the same factor.',
    'add-opposite': 'Replace subtraction with addition of the opposite.',
    'multiply-reciprocal': 'Replace division by multiplication by the reciprocal.'
};
const symbols = {addition: '+', subtraction: '−', multiplication: '×', division: '÷'} as const;

/** Preserve exact terminating decimal values in decimal tasks. */
export function propertyResultText(value: ExactNumericValue, data: RationalPropertyRelationProblem): string {
    if (data.continuation?.adjustment.notation.kind === 'decimal') {
        const denominator = BigInt(value.denominator);
        for (let scale = 1, power = 10n; scale <= 15; scale++, power *= 10n) {
            const scaled = BigInt(value.numerator) * power;
            if (scaled % denominator !== 0n) continue;
            const coefficient = Number(scaled / denominator);
            if (Number.isSafeInteger(coefficient)) return decimalNumeral(coefficient, scale);
            break;
        }
    }
    return exactNumericValue(value);
}

/** Present the supplied equivalent expressions and their exact reductions. */
export function RationalPropertyWork({data}: {data: RationalPropertyRelationProblem}) {
    const {inverse, rewrites, original} = data;
    const final = rewrites[rewrites.length - 1]!.calculation;
    const operations = final.reductions.flatMap(({evidence, targetNodeId}) =>
        evidence.kind === 'binary' ? [{...evidence, targetNodeId}] : []);
    const operandText = (value: ExactNumericValue) => value.numerator < 0 || value.denominator !== 1
        ? `(${propertyResultText(value, data)})` : propertyResultText(value, data);
    return <div className="space-y-3" data-role="rational-property-work">
        {inverse && <p data-role="rational-property-identity">
            {inverse.operation === 'addition' ? 'Adding a number and its opposite gives 0.'
                : 'Multiplying a number by its reciprocal gives 1.'}
            {' '}({exactNumericValue(inverse.operand)}) {inverse.operation === 'addition' ? '+' : '×'}
            {' '}({exactNumericValue(inverse.value)}) = {inverse.operation === 'addition' ? 0 : 1}.
        </p>}
        {rewrites.map(({reason, calculation}, index) => <div key={index} data-role="rational-property-rewrite">
            <p>{reasons[reason]}</p>
            <p className="mt-1 text-xl"><ExactNumericExpression node={calculation.expression} /></p>
        </div>)}
        {operations.length > 1 && <ul className="space-y-1" data-role="rational-property-calculation">
            {operations.map(({operation, operands, result, targetNodeId}) => <li key={targetNodeId}>
                {operandText(operands[0])} {symbols[operation]} {operandText(operands[1])} = {propertyResultText(result, data)}
            </li>)}
        </ul>}
        <p className="font-semibold">The expression equals {propertyResultText(original.finalValue, data)}.</p>
    </div>;
}
