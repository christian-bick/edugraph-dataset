import type {ExactNumericLiteral, RationalProblemCalculationProblem} from '../../../types/problems.ts';
import {QuotientFraction, quotientValueText} from '../numbers/quotient-fraction.tsx';
import {ExactNumericExpression} from './numerical-power-expression-format.tsx';
import {rationalCalculationValueText} from './rational-calculation-display.ts';

export type RationalBinaryCalculation = Extract<RationalProblemCalculationProblem, {profile: 'binary'}>;

function StackedOperand({operand, missing = false}: {operand: ExactNumericLiteral; missing?: boolean}) {
    const {notation} = operand;
    if (notation.kind === 'fraction') {
        return <QuotientFraction numerator={missing ? '?' : notation.numerator} denominator={notation.denominator} />;
    }
    return missing ? <span>?</span> : <ExactNumericExpression node={operand} />;
}

export function RationalBinaryExpression({data, missingRight = false}: {data: RationalBinaryCalculation; missingRight?: boolean}) {
    if (data.layout !== 'stacked-fraction') return <ExactNumericExpression node={data.calculation.expression} />;
    const [left, right] = data.operands;
    return <span className="inline-flex flex-col items-stretch text-center align-middle" data-role="rational-complex-quotient">
        <span className="border-b-2 border-current px-4 pb-1.5" data-role="rational-complex-dividend">
            <StackedOperand operand={left} />
        </span>
        <span className="px-4 pt-1.5" data-role={missingRight ? 'rational-story-slot' : 'rational-complex-divisor'}>
            <StackedOperand operand={right} missing={missingRight} />
        </span>
    </span>;
}

export function RationalBinaryWork({data, unit}: {data: RationalBinaryCalculation; unit?: string}) {
    const preferDecimal = data.layout === 'infix' && data.operands.some(operand => operand.notation.kind === 'decimal');
    const result = preferDecimal ? rationalCalculationValueText(data.calculation.finalValue) : quotientValueText(data.calculation.finalValue);
    return <p className="flex flex-wrap items-center gap-2 text-xl" data-role="rational-binary-work">
        <RationalBinaryExpression data={data} />
        {data.operation === 'division' && <>
            <span>=</span>
            <span className="inline-flex items-center gap-2" data-role="rational-reciprocal-work">
                {data.layout === 'stacked-fraction' ? <>
                    <StackedOperand operand={data.operands[0]} /> <span>×</span> <StackedOperand operand={data.reciprocal} />
                </> : <>
                    <ExactNumericExpression node={data.operands[0]} atomic /> <span>×</span>
                    <ExactNumericExpression node={data.reciprocal} atomic />
                </>}
            </span>
        </>}
        <span>=</span>
        <strong data-role="rational-binary-result">
            {result}{unit && ` ${unit}`}
        </strong>
    </p>;
}
