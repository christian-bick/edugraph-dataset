import {factorText, PolynomialCard, signedInteger} from './polynomial-operation-display.tsx';
import {Answer, discriminantWork, factoredEquation, formulaWork, Given, givenEquation, normalizedLeft,
    type QuadraticProps, rootEntries, scalar, squared, standard, validateQuadratic} from './quadratic-display.tsx';

function SquareSteps({data}: Pick<QuadraticProps, 'data'>) {
    const {square} = data;
    return <>
        <p>Divide by {signedInteger(data.a)} and move the constant to the other side.</p>
        <p className="font-serif text-xl">{normalizedLeft(data)} = {scalar(square.normalizedConstant, -1)}.</p>
        <p>Add the square of half the linear coefficient to both sides.</p>
        <p className="font-serif text-xl">{normalizedLeft(data)} + {scalar(square.addedSquare)}
            {' = '}{scalar(square.normalizedConstant, -1)} + {scalar(square.addedSquare)}.</p>
        <p className="font-serif text-xl">{squared(data.symbol, square.h)} = {scalar(square.q)}.</p>
    </>;
}

export function QuadraticSquareForm({data, answer}: QuadraticProps) {
    validateQuadratic('quadratic-square-form', data);
    return <PolynomialCard title="Complete the square">
        <Given>{standard(data)}</Given>
        <p>Transform the equation into a squared linear expression equal to a constant.
            Show how each change preserves its solutions.</p>
        {answer && <Answer><SquareSteps data={data}/></Answer>}
    </PolynomialCard>;
}

export function QuadraticFormulaDerivation({data, answer}: QuadraticProps) {
    validateQuadratic('quadratic-formula-derivation', data);
    const {general, symbol: x} = data, [a, b, c] = general.coefficients, w = general.squareRootSymbol;
    const start = a + x + '² + ' + b + x + ' + ' + c + ' = 0';
    const delta = b + '² − 4' + a + c;
    return <PolynomialCard title="Derive the quadratic formula">
        <Given>{start}</Given>
        <p>The coefficients {a}, {b} and {c} are arbitrary complex numbers with {a} ≠ 0.
            Complete the square and derive a formula for all values of <i>{x}</i> that solve the equation.</p>
        <p>Check your completed-square step on {standard(data)}. What square equals the discriminant in this case?</p>
        {answer && <Answer>
            <p>Multiply by 4{a}, then add {b}² to both sides after moving the constant term.</p>
            <p className="font-serif text-xl">4{a}²{x}² + 4{a}{b}{x} = −4{a}{c}.</p>
            <p className="font-serif text-xl">(2{a}{x} + {b})² = {delta}.</p>
            <p>Choose a complex square root {w} of {delta}. Then 2{a}{x} + {b} = ±{w}.
                The two signs coincide when {w} = 0.</p>
            <p className="font-serif text-xl">{x} = (−{b} ± √({delta})) / (2{a}).</p>
            <p>Division by 2{a} is valid because {a} ≠ 0. Both square-root branches have been included.</p>
            <p>For the given equation, (2 · {factorText(data.a)}{x} + {factorText(data.b)})²
                {' = '}{discriminantWork(data)} = {signedInteger(data.discriminant)}.</p>
        </Answer>}
    </PolynomialCard>;
}

function RealRoots({data}: Pick<QuadraticProps, 'data'>) {
    if (data.roots.kind === 'nonreal-pair') return <p>There are no real solutions.</p>;
    return <p>The real solution set is {'{' + rootEntries(data).join(', ') + '}'}.
        {data.roots.kind === 'double-real' && ' The root has multiplicity two.'}</p>;
}

function MethodWork({data}: Pick<QuadraticProps, 'data'>) {
    const {givenForm, roots, square, symbol} = data;
    if (givenForm === 'bare-square') return <>
        <p>Inspection works because the right side is a familiar perfect square. A number and its opposite have the same square.</p>
        <p className="font-serif text-xl">{rootEntries(data).map(value => '(' + value + ')²').join(' = ')} = {signedInteger(-data.c)}.</p>
    </>;
    if (givenForm === 'scaled-square') return <>
        <p>The squared expression is already isolated up to its nonzero multiplier. Divide by {signedInteger(data.a)}.</p>
        <p className="font-serif text-xl">{squared(symbol, square.h)} = {scalar(square.q)}.</p>
        {square.q.numerator >= 0 && <p>Taking both square roots gives {symbol} = {scalar(square.h)} ± √({scalar(square.q)}).</p>}
    </>;
    if (roots.kind === 'double-real' || roots.rationalValues) return <>
        <p>{givenForm === 'grouped-products' ? 'Take out the common binomial factor, then use the zero-product property.'
            : 'The coefficients allow rational linear factors. Factor the left side, then set each factor equal to zero.'}</p>
        <p className="font-serif text-xl">{factoredEquation(data)}.</p>
    </>;
    if (square.normalizedLinear.denominator === 1 && square.normalizedLinear.numerator % 2 === 0) return <>
        <p>After normalization, the linear coefficient has an integer half, which makes completing the square convenient.</p>
        <SquareSteps data={data}/>
        {square.q.numerator >= 0 && <p>Taking square roots gives {symbol} = {scalar(square.h)} ± √({scalar(square.q)}).</p>}
    </>;
    return <><p>The expanded equation has no rational linear factors. The quadratic formula applies directly to its coefficients.</p>
        <p className="font-serif text-xl">Δ = {discriminantWork(data)} = {signedInteger(data.discriminant)}.</p>
        <p className="font-serif text-xl">{formulaWork(data)}.</p></>;
}

export function QuadraticMethodSolve({data, answer, work}: QuadraticProps & {work: 'inference' | 'calculation'}) {
    validateQuadratic('quadratic-method-solve', data);
    return <PolynomialCard title="Choose a method and solve">
        <Given>{givenEquation(data)}</Given>
        <p>Which method suits the equation as written? Justify your choice and give every real solution.
            {' '}{work === 'inference' ? 'Explain what you can infer directly from its form.' : 'Show the calculation for your chosen method.'}</p>
        {answer && <Answer><MethodWork data={data}/><RealRoots data={data}/></Answer>}
    </PolynomialCard>;
}

export function QuadraticRootClassification({data, answer}: QuadraticProps) {
    validateQuadratic('quadratic-root-classification', data);
    const {roots, discriminant} = data;
    return <PolynomialCard title="Classify the roots">
        <Given>{standard(data)}</Given>
        <p>Use the discriminant under the square root in the quadratic formula. Decide whether the roots are
            two distinct real numbers, one repeated real number, or two nonreal conjugates of the form <i>r ± si</i> with <i>s</i> ≠ 0.</p>
        <p className="font-serif text-xl">{data.symbol} = ({signedInteger(-data.b)} ± √({discriminantWork(data)})) / {factorText(2 * data.a)}.</p>
        {answer && <Answer>
            <p className="font-serif text-xl">Δ = {discriminantWork(data)} = {signedInteger(discriminant)}.</p>
            <p>{roots.kind === 'double-real' ? 'The discriminant is zero. Its square root is zero, so the two branches coincide in one repeated real root.'
                : roots.kind === 'real-pair' ? 'The discriminant is positive. Its square root is a nonzero real number, producing two distinct real roots.'
                    : 'The discriminant is negative. Its square roots are nonzero and purely imaginary, producing two nonreal conjugate roots.'}</p>
        </Answer>}
    </PolynomialCard>;
}

export function QuadraticComplexRoots({data, answer}: QuadraticProps) {
    validateQuadratic('quadratic-complex-roots', data);
    return <PolynomialCard title="Solve over the complex numbers">
        <Given>{standard(data)}</Given>
        <p>Find every solution and write each in rectangular form, with real and imaginary parts.</p>
        {answer && <Answer>
            <p className="font-serif text-xl">Δ = {discriminantWork(data)} = {signedInteger(data.discriminant)}.</p>
            <p className="font-serif text-xl">{formulaWork(data)}.</p>
            <p>{data.roots.kind === 'nonreal-pair'
                ? 'Since the discriminant is negative, take out i from its square root. The two imaginary parts have opposite signs.'
                : 'The square roots of this discriminant are real, so each solution has imaginary part zero.'}</p>
            <p className="font-serif text-xl">{data.symbol} ∈ {'{' + rootEntries(data, true).join(', ') + '}'}.</p>
            {data.roots.kind === 'double-real' && <p>The single distinct root occurs twice.</p>}
        </Answer>}
    </PolynomialCard>;
}
