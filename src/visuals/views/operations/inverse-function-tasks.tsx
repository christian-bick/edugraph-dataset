import type {FunctionHalfLine, InvertibleFunctionProblem} from '../../../types/invertible-function-problems.ts';
import {isInvertibleFunctionProblem} from '../../../types/problem-guards/invertible-function.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {CoordinatePlot, ExerciseCard, NumberPairsTable, WorkedAnswer} from '../quantitative-display.tsx';
import {factorText, signedInteger} from './polynomial-operation-display.tsx';
import type {InverseBranchProblem} from '../../../types/problems.ts';
import {TrigInverseConstruction, TrigPreimage, TrigReadInverse, TrigRestrictDomain, TrigVerifyInverse, TrigWriteInverse} from './trigonometric-branch-tasks.tsx';

type Props = {data: InvertibleFunctionProblem; answer: boolean};
type BranchProps = {data: InverseBranchProblem; answer: boolean};

function validate(id: string, data: InvertibleFunctionProblem) {
    if (!isInvertibleFunctionProblem(data)) throw new ViewValidationError(id, 'Expected a restricted bijection with both composition witnesses.');
}

function halfLine(set: FunctionHalfLine, symbol: string) {
    const bound = set.side === 1 ? (set.closed ? '≥' : '>') : (set.closed ? '≤' : '<');
    return symbol + ' ' + bound + ' ' + signedInteger(set.edge);
}
const shifted = (symbol: string, shift: number) => shift === 0 ? symbol
    : symbol + (shift > 0 ? ' − ' : ' + ') + Math.abs(shift);
function sumTerm(offset: number, coefficient: number, term: string) {
    const magnitude = (Math.abs(coefficient) === 1 ? '' : Math.abs(coefficient)) + term;
    if (offset === 0) return (coefficient < 0 ? '−' : '') + magnitude;
    return signedInteger(offset) + (coefficient < 0 ? ' − ' : ' + ') + magnitude;
}
const group = (expression: string) => '(' + expression + ')';
function forward(data: InvertibleFunctionProblem, x = 'x') {
    const term = shifted(x, data.h);
    if (data.family === 'square') return sumTerm(data.k, data.a, group(term) + '²');
    return sumTerm(data.k, Math.sign(data.a), Math.abs(data.a) + '/|' + term + '|');
}
function distance(data: InvertibleFunctionProblem, y: string) {
    const numerator = shifted(y, data.k);
    return data.family === 'square' ? '√(' + group(numerator) + '/' + factorText(data.a) + ')'
        : group(signedInteger(data.a) + '/' + group(numerator));
}
function inverse(data: InvertibleFunctionProblem, y: string, candidate = false) {
    const coefficient = candidate ? data.candidate.side * data.candidate.multiplier : data.domain.side;
    return sumTerm(data.h, coefficient, distance(data, y));
}
function GivenBranch({data}: Pick<Props, 'data'>) {
    return <p className="font-serif text-xl">f(x) = {forward(data)}, &nbsp; {halfLine(data.domain, 'x')}.</p>;
}

export function InvertibleFunctionPreimageTask({data, answer}: BranchProps) {
    if ('shift' in data) return <TrigPreimage data={data} answer={answer}/>;
    validate('invertible-function-preimage', data);
    const {x, y} = data.preimage;
    return <ExerciseCard title="Find the input">
        <GivenBranch data={data}/>
        <p>Solve f(x) = {signedInteger(y)} on the given domain. Check your input in the original equation.</p>
        {answer && <WorkedAnswer>
            <p>|{shifted('x', data.h)}| = {distance(data, factorText(y))} = {Math.abs(x - data.h)}.</p>
            <p>The domain requires {halfLine(data.domain, 'x')}, so x = {signedInteger(x)}.</p>
            <p>Substitution gives f({signedInteger(x)}) = {forward(data, factorText(x))} = {signedInteger(y)}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function FunctionWriteInverseTask({data, answer}: BranchProps) {
    if ('shift' in data) return <TrigWriteInverse data={data} answer={answer}/>;
    validate('function-write-inverse', data);
    return <ExerciseCard title="Write the inverse rule">
        <GivenBranch data={data}/>
        <p>Find f⁻¹(y) for an arbitrary output y. State the domain and range of the inverse.</p>
        {answer && <WorkedAnswer>
            <p>Set y = {forward(data)}. Solving for distance from {signedInteger(data.h)} gives
                {' '}|{shifted('x', data.h)}| = {distance(data, 'y')}.</p>
            <p>Use the side {halfLine(data.domain, 'x')} to obtain <strong>f⁻¹(y) = {inverse(data, 'y')}.</strong></p>
            <p>Its domain is {halfLine(data.image, 'y')}, the range of f. Its range is {halfLine(data.domain, 'x')}, the domain of f.</p>
            {data.family === 'reciprocal-distance' && <p>The forward denominator excludes x = {signedInteger(data.h)}.
                The inverse denominator excludes y = {signedInteger(data.k)}.</p>}
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function FunctionVerifyInverseTask({data, answer}: BranchProps) {
    if ('shift' in data) return <TrigVerifyInverse data={data} answer={answer}/>;
    validate('function-verify-inverse', data);
    const {candidate} = data;
    const admissible = candidate.forwardCompositionDomain === 'full-image';
    const inner = '|' + shifted('x', data.h) + '|';
    const reverse = sumTerm(data.h, candidate.inputScale, group(shifted('x', data.h)));
    const forwardComposite = candidate.outputScale === 0.5
        ? sumTerm(data.k, 1, group(shifted('y', data.k)) + '/2')
        : sumTerm(data.k, candidate.outputScale, group(shifted('y', data.k)));
    return <ExerciseCard title="Test the proposed inverse">
        <GivenBranch data={data}/>
        <p className="font-serif text-xl">g(y) = {inverse(data, 'y', true)}, &nbsp; {halfLine(data.image, 'y')}.</p>
        <p>Are f and g inverse functions? Check both compositions and the sets on which they are defined.</p>
        {answer && <WorkedAnswer>
            <p>Substitute y = f(x) into g. The distance term becomes {data.family === 'square'
                ? '√(' + group(shifted('x', data.h)) + '²)' : signedInteger(data.a) + '/(' + signedInteger(data.a) + '/' + inner + ')'} = {inner}.
                {' '}Thus g(f(x)) = {reverse}{candidate.inputScale === 1 ? ' = x' : ' ≠ x in general'}.</p>
            <p>The range of g is {halfLine(candidate.image, 'x')}. {admissible
                ? 'This is the domain of f.' : 'It is the opposite branch from the domain of f.'}</p>
            {admissible ? <p>f(g(y)) = {forward(data, group(inverse(data, 'y', true)))} = {forwardComposite}
                {candidate.outputScale === 1 ? ' = y' : ' ≠ y in general'} for {halfLine(data.image, 'y')}.</p>
                : <p>{candidate.forwardCompositionDomain === 'edge-only'
                    ? 'Only the common endpoint is admissible, giving f(g(' + signedInteger(data.k) + ')) = ' + signedInteger(data.k) + '.'
                    : 'No output of g lies in the domain of f, so f(g(y)) is undefined throughout the proposed domain.'}</p>}
            <p><strong>{candidate.inverse ? 'Yes. Both compositions are identities on the required domains.'
                : 'No. The two compositions do not give the required identities.'}</strong></p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function FunctionReadInverseTask({data, answer, representation}: BranchProps & {representation: 'graph' | 'table'}) {
    if ('shift' in data) return <TrigReadInverse data={data} answer={answer} representation={representation}/>;
    validate('function-read-inverse', data);
    const {x, y} = data.preimage;
    return <ExerciseCard title="Read an inverse value">
        <p>The function f is one-to-one. The {representation} shows part of its domain.</p>
        {representation === 'graph' ? <CoordinatePlot scalePoints={data.pairs} line={data.curve} points={data.pairs}
            markedEndpoints={data.pairs} includeMarkedTicks xLabel="Input x" yLabel="Output f(x)"/>
            : <NumberPairsTable points={data.pairs} yLabel="Output f(x)"/>}
        <p>Use the {representation} to find f⁻¹({signedInteger(y)}).</p>
        {answer && <WorkedAnswer>At output {signedInteger(y)}, the {representation} gives the input {signedInteger(x)}.
            Thus f⁻¹({signedInteger(y)}) = {signedInteger(x)}.</WorkedAnswer>}
    </ExerciseCard>;
}

export function FunctionRestrictDomainTask({data, answer}: BranchProps) {
    if ('shift' in data) return <TrigRestrictDomain data={data} answer={answer}/>;
    validate('function-restrict-domain', data);
    const {collision} = data;
    return <ExerciseCard title="Restrict the domain">
        <p className="font-serif text-xl">F(x) = {forward(data)}, &nbsp; {data.family === 'square'
            ? 'x ∈ ℝ' : 'x ∈ ℝ, x ≠ ' + signedInteger(data.h)}.</p>
        <p>F({signedInteger(collision.left)}) = F({signedInteger(collision.right)}) = {signedInteger(collision.output)}.</p>
        <p>Give an interval with more than one point on which F has an inverse. Explain why each output has exactly one input on your interval.</p>
        {answer && <WorkedAnswer>
            <p>One possible restriction is {halfLine(data.domain, 'x')}. On this branch F is strictly {data.monotonicity}
                {' '}and has range {halfLine(data.image, 'y')}.</p>
            <p>For each y in this range, x = {inverse(data, 'y')} is the unique input on the chosen side.
                The other full branch also works, as does any nontrivial subinterval of either branch.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function InverseConstructionTask({data, answer}: BranchProps) {
    if ('shift' in data) return <TrigInverseConstruction data={data} answer={answer}/>;
    validate('trigonometric-inverse-construction', data);
    return <ExerciseCard title="Construct an inverse branch"><p>Let F(x) = {forward(data)}. The distinct inputs {data.collision.left} and {data.collision.right} both give {data.collision.output}.</p>
        <p>Consider the restriction {halfLine(data.domain, 'x')}. Give its range and explain why reversing the input-output pairs on this interval defines a function.</p>
        {answer && <WorkedAnswer><p>On this branch F is strictly {data.monotonicity} and its range is {halfLine(data.image, 'y')}. Strict monotonicity ensures each attained output has just one input. Exchanging inputs and outputs therefore gives F⁻¹(y) = {inverse(data, 'y')}.</p></WorkedAnswer>}</ExerciseCard>;
}
