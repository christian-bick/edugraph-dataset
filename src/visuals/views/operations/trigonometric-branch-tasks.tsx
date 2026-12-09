import {isTrigonometricBranch, type TrigonometricBranchProblem} from '../../../types/trigonometric-branch-problems.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {CoordinatePlot, ExerciseCard, NumberPairsTable, WorkedAnswer} from '../quantitative-display.tsx';

type Props = {data: TrigonometricBranchProblem; answer: boolean};
const functions = {sine: ['sin', 'arcsin'], cosine: ['cos', 'arccos'], tangent: ['tan', 'arctan']} as const;
function pi(ticks: number): string {
    if (!ticks) return '0';
    const gcd = [12, 6, 4, 3, 2, 1].find(n => ticks % n === 0)!;
    const numerator = Math.abs(ticks / gcd), denominator = 12 / gcd;
    return (ticks < 0 ? '−' : '') + (numerator === 1 ? '' : numerator) + 'π' + (denominator === 1 ? '' : '/' + denominator);
}
const offset = (ticks: number) => ticks === 0 ? '' : (ticks < 0 ? ' − ' : ' + ') + pi(Math.abs(ticks));
function describe(data: TrigonometricBranchProblem) {
    if (!isTrigonometricBranch(data)) throw new ViewValidationError('trigonometric-inverse', 'Expected a monotone branch and compatible inverse witnesses.');
    const [f, arc] = functions[data.family], {domain} = data;
    const interval = (domain.closed ? '[' : '(') + pi(domain.lower) + ', ' + pi(domain.upper) + (domain.closed ? ']' : ')');
    const image = data.image === 'all-reals' ? 'ℝ' : '[−1, 1]';
    const rule = arc + '(y)' + offset(data.shift);
    const change = data.family === 'sine' ? 'sine rises strictly from −1 to 1'
        : data.family === 'cosine' ? 'cosine falls strictly from 1 to −1' : 'tangent rises strictly from −∞ to +∞ between consecutive vertical asymptotes';
    return {f, arc, interval, image, rule, change};
}

export function TrigPreimage({data, answer}: Props) {
    const {f, arc, interval} = describe(data), {twelfthsOfPi, output} = data.preimage;
    return <ExerciseCard title="Find the input"><p>Let f(x) = {f}(x) for x ∈ {interval} in radians. Solve f(x) = {output} and check the input.</p>
        {answer && <WorkedAnswer><p>The unique input on this branch is {arc}({output}){offset(data.shift)} = {pi(twelfthsOfPi)}.</p>
            <p>This angle belongs to {interval} and {f}({pi(twelfthsOfPi)}) = {output}.</p></WorkedAnswer>}</ExerciseCard>;
}
export function TrigWriteInverse({data, answer}: Props) {
    const {f, arc, interval, image, rule} = describe(data);
    return <ExerciseCard title="Write the inverse rule"><p>Let f(x) = {f}(x) for x ∈ {interval} in radians. Find f⁻¹(y) and state its domain and range.</p>
        {answer && <WorkedAnswer><p>For y ∈ {image}, {arc}(y) gives the unique angle on the principal branch. Translating that angle by {pi(data.shift)} puts it on the specified branch and preserves its {data.family}.</p>
            <p>Thus f⁻¹(y) = {rule}, with domain {image} and range {interval}.</p></WorkedAnswer>}</ExerciseCard>;
}
export function TrigVerifyInverse({data, answer}: Props) {
    const {f, arc, interval, image} = describe(data), extra = data.candidateShift;
    const candidate = arc + '(y)' + offset(data.shift + extra);
    return <ExerciseCard title="Test the proposed inverse"><p>Let f(x) = {f}(x) on {interval}, with angles in radians.
        For y ∈ {image}, let g(y) = {candidate}. Is g the inverse of f? Check both compositions and their domains.</p>
        {answer && <WorkedAnswer><p>For x ∈ {interval}, the principal inverse returns the corresponding principal angle. Therefore g(f(x)) = x{offset(extra)}.</p>
            {extra === 0 ? <p>The range of g is {interval}; every g(y) is in the domain of f. For all y ∈ {image}, f(g(y)) = y by periodicity and the definition of {arc}. Both compositions are identities, so g is the inverse.</p>
                : <p>The candidate shifts the correct angle by a further {pi(extra)}. Its entire range is a disjoint translate of {interval}, so f(g(y)) is undefined for every y ∈ {image} under the stated restriction. The candidate is not the inverse.</p>}</WorkedAnswer>}</ExerciseCard>;
}
export function TrigReadInverse({data, answer, representation}: Props & {representation: 'graph' | 'table'}) {
    describe(data);
    const points = data.pairs.map(p => ({x: p.twelfthsOfPi, y: p.output})), {output, twelfthsOfPi} = data.preimage;
    return <ExerciseCard title="Read an inverse value"><p>The {representation} displays part of a one-to-one branch. The input coordinate counts twelfths of π radians.</p>
        {representation === 'graph' ? <CoordinatePlot scalePoints={[...points, ...data.curve]} points={points} line={data.curve}
            markedEndpoints={points} includeMarkedTicks xLabel="Input in twelfths of π" yLabel="Output f(x)"/>
            : <NumberPairsTable points={points} xLabel="Input in twelfths of π" yLabel="Output f(x)"/>}
        <p>Use the {representation} to find f⁻¹({output}) in radians.</p>
        {answer && <WorkedAnswer>At output {output}, the input coordinate is {twelfthsOfPi}. Thus f⁻¹({output}) = {pi(twelfthsOfPi)} radians.</WorkedAnswer>}</ExerciseCard>;
}
export function TrigRestrictDomain({data, answer}: Props) {
    const {f, interval, image, rule} = describe(data);
    return <ExerciseCard title="Restrict the domain"><p>On its full domain, {f}({pi(data.collision.first)}) = {f}({pi(data.collision.second)}) = {data.collision.output}.</p>
        <p>Choose an interval of more than one point on which F(x) = {f}(x) has an inverse. Explain why each output has exactly one input.</p>
        {answer && <WorkedAnswer><p>One option is {interval}. On it F is strictly {data.monotonicity}, covers {image}, and each output y corresponds to exactly one x = {rule}. Other strictly monotone intervals also work.</p></WorkedAnswer>}</ExerciseCard>;
}
export function TrigInverseConstruction({data, answer}: Props) {
    const {f, interval, image, rule, change} = describe(data);
    const midpoint = pi((data.domain.lower + data.domain.upper) / 2);
    return <ExerciseCard title="Construct an inverse branch">
        <p>Let F(x) = {f}(x), with x in radians. On its full domain {f}({pi(data.collision.first)}) = {f}({pi(data.collision.second)}) = {data.collision.output}.</p>
        <p>Find a maximal strictly monotone interval centered at {midpoint}. Give its range and explain why exchanging inputs and outputs on this interval defines an inverse function.</p>
        {answer && <WorkedAnswer><p>Use {interval}. On the principal branch {change}. Translation by {pi(data.shift)}, a whole number of periods, gives the same behavior on this interval. Its range is {image}.</p>
            <p>Strict monotonicity makes repeated outputs impossible on this branch, and every y in its range occurs. Reversing the pairs therefore assigns one angle to each y.</p>
            <p>F⁻¹(y) = {rule}, from {image} to {interval}.</p></WorkedAnswer>}</ExerciseCard>;
}
