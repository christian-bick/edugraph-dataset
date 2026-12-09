import type {ComplexArithmeticProblem, ComplexNumberStructureProblem, GaussianCoefficient} from '../../../types/complex-number-problems.ts';
import {isComplexArithmeticProblem, isComplexNumberStructureProblem} from '../../../types/problem-guards/complex-numbers.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {signedInteger} from './polynomial-operation-display.tsx';

type StructureProps = {data: ComplexNumberStructureProblem; answer: boolean};
const magnitude = (n: number, variable: string) => (Math.abs(n) === 1 && variable ? '' : Math.abs(n)) + variable;
function term(n: number, variable = '') {
    return (n < 0 ? '−' : '') + magnitude(n, variable);
}
const plusTerm = (n: number, variable = '') => (n < 0 ? ' − ' : ' + ') + magnitude(n, variable);
export function standard(z: GaussianCoefficient, explicitParts = false) {
    if (!explicitParts && !z.imaginary) return signedInteger(z.real);
    if (!explicitParts && !z.real) return term(z.imaginary, 'i');
    return signedInteger(z.real) + plusTerm(z.imaginary, 'i');
}
const group = (z: GaussianCoefficient) => '(' + standard(z) + ')';
const sum = ([a, b]: readonly [number, number]) => '(' + signedInteger(a) + plusTerm(b) + ')';
function validateStructure(id: string, data: ComplexNumberStructureProblem) {
    if (!isComplexNumberStructureProblem(data)) throw new ViewValidationError(id, 'Expected the designated imaginary unit and real components.');
}

export function ImaginaryUnitDefinitionTask({data, answer}: StructureProps) {
    validateStructure('imaginary-unit-definition', data);
    const {unit, example} = data;
    return <ExerciseCard title="Define the imaginary unit">
        <p>In the complex number z = {standard(example, true)}, the symbol {unit.symbol} denotes the imaginary unit.</p>
        <p>Write the equation for the square of {unit.symbol} that distinguishes this unit from a real number.</p>
        {answer && <WorkedAnswer>
            <p className="font-serif text-xl">{unit.symbol}² = {signedInteger(unit.square)}.</p>
            <p>Every real square is nonnegative. The designated imaginary unit has square {signedInteger(unit.square)}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function ComplexStandardFormTask({data, answer}: StructureProps) {
    validateStructure('complex-standard-form', data);
    const [a, b] = data.components, {example} = data;
    return <ExerciseCard title="Write the standard form">
        <p>Write the general form of a complex number using {a}, {b} and i. State the number set for {a} and {b}.</p>
        <p>Then write the number with real part {signedInteger(example.real)} and imaginary part {signedInteger(example.imaginary)}.</p>
        {answer && <WorkedAnswer>
            <p>z = {a} + {b}i, where {a}, {b} ∈ ℝ. The real part is {a} and the imaginary part is {b}.</p>
            <p>Here {a} = {signedInteger(example.real)} and {b} = {signedInteger(example.imaginary)}, giving z = {standard(example, true)}
                {(!example.real || !example.imaginary) && ' = ' + standard(example)}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function ComplexArithmeticCalculationTask({data, answer}: {data: ComplexArithmeticProblem; answer: boolean}) {
    if (!isComplexArithmeticProblem(data)) throw new ViewValidationError('complex-arithmetic-calculation', 'Expected complex operands and consistent signed component terms.');
    const {operation, left, right} = data;
    const operator = operation === 'multiply' ? ' × ' : operation === 'subtract' ? ' − ' : ' + ';
    return <ExerciseCard title={operation === 'multiply' ? 'Multiply complex numbers' : operation === 'subtract' ? 'Subtract complex numbers' : 'Add complex numbers'}>
        <p className="font-serif text-2xl">{group(left)}{operator}{group(right)}</p>
        <p>{operation === 'multiply'
            ? 'Distribute the product. Use commutativity and associativity of addition to regroup the four terms. Apply i² = −1 and give the result in standard form.'
            : (operation === 'subtract' ? 'First write the difference as addition of the opposite. ' : '')
                + 'Use commutativity and associativity of addition to group like terms, then give the result in standard form.'}</p>
        {answer && <WorkedAnswer>
            {operation === 'subtract' && <p>The opposite of {standard(right)} is {standard(data.additiveRight)}.
                Add {group(left)} + {group(data.additiveRight)}.</p>}
            {operation === 'multiply' && <p>Distributing gives {signedInteger(data.products.ac)}{plusTerm(data.products.ad, 'i')}
                {plusTerm(data.products.bc, 'i')}{plusTerm(data.products.bd, 'i²')}.
                {' '}Since i² = −1, the last term is {signedInteger(data.realTerms[1])}.</p>}
            <p>Reorder and associate the terms by their real and imaginary parts.</p>
            <p className="font-serif text-xl">{sum(data.realTerms)} + {sum(data.imaginaryTerms)}i = {standard(data.result)}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
