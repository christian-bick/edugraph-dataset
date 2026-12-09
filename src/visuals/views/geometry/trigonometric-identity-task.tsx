import type {TrigonometricIdentityProblem} from '../../../types/trigonometric-identity-problems.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

const names = {sine: 'sin', cosine: 'cos', tangent: 'tan'} as const;

function fraction(n: number, d: number) {
    return `${n * Math.sign(d)}/${Math.abs(d)}`;
}

function PythagoreanProof({data, answer}: {
    data: Extract<TrigonometricIdentityProblem, {kind: 'pythagorean-proof'}>; answer: boolean;
}) {
    const rad = data.referenceTwelfths * Math.PI / 12;
    const px = 254 + 83 * Math.cos(rad), py = 115 - 83 * Math.sin(rad);
    return <ExerciseCard title="Prove the Pythagorean trigonometric identity">
        <p>Let P be the terminal point for an arbitrary angle θ on the unit circle.
            Use the coordinate definition and the Pythagorean theorem to prove cos² θ + sin² θ = 1 for every real θ.</p>
        <svg viewBox="0 0 510 228" className="w-full" role="img" aria-label="Unit circle and terminal point with coordinate projection">
            <line x1="147" x2="362" y1="115" y2="115" stroke="#64748b" />
            <line x1="254" x2="254" y1="8" y2="220" stroke="#64748b" />
            <circle cx="254" cy="115" r="83" fill="none" stroke="#1e40af" strokeWidth="2" />
            <path d={`M254 115 L${px} ${py} L${px} 115 Z`} fill="#dbeafe" stroke="#1e40af" />
            <circle cx={px} cy={py} r="4" fill="#be123c" />
            <text x={px < 254 ? px - 8 : px + 8} y={py - 7} textAnchor={px < 254 ? 'end' : 'start'}
                fontSize="13">P (cos θ, sin θ)</text>
            <text x="365" y="118" fontSize="13">x</text><text x="259" y="13" fontSize="13">y</text>
            <text x={(px + 254) / 2} y={(py + 115) / 2 - 8} fontSize="13">1</text>
        </svg>
        {answer && <WorkedAnswer>
            <p>Off the axes, the perpendicular projection gives a right triangle with leg lengths |cos θ|
                and |sin θ|. Its hypotenuse is the unit radius. Squaring the lengths gives
                cos² θ + sin² θ = 1² = 1, in every quadrant.</p>
            <p>On an axis one coordinate is 0 and the other is 1 or −1. Their squares still sum to 1.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

function RecoverRatio({data, answer}: {
    data: Extract<TrigonometricIdentityProblem, {kind: 'recover'}>; answer: boolean;
}) {
    const {quadrant, given, sineNumerator: s, cosineNumerator: c, hypotenuse: h, includeTangent} = data;
    const sin = fraction(s, h), cos = fraction(c, h), tan = fraction(s, c);
    const displayed = {sine: sin, cosine: cos, tangent: tan};
    const unknowns = (includeTangent ? ['sine', 'cosine', 'tangent'] as const : ['sine', 'cosine'] as const)
        .filter(fn => fn !== given).map(fn => `${names[fn]} θ`).join(' and ');
    return <ExerciseCard title="Recover exact trigonometric values">
        <p>{names[given]} θ = {displayed[given]} and θ lies in quadrant {['I', 'II', 'III', 'IV'][quadrant - 1]}.
            Find {unknowns} exactly. Use sin² θ + cos² θ = 1 and explain your choice of signs.</p>
        {answer && <WorkedAnswer>
            <p>In this quadrant sin θ is {s > 0 ? 'positive' : 'negative'} and cos θ is {c > 0 ? 'positive' : 'negative'}.</p>
            {given === 'tangent'
                ? <p>Write sin θ = ({tan}) cos θ. Substitution gives
                    [1 + ({tan})²] cos² θ = 1, so cos² θ = {c ** 2}/{h ** 2}.
                    Taking the required sign gives cos θ = {cos}, then sin θ = {sin}.</p>
                : <p>{given === 'sine' ? 'cos' : 'sin'}² θ = 1 − ({displayed[given]})² =
                    {' '}{(given === 'sine' ? c : s) ** 2}/{h ** 2}. The signed square root gives
                    {' '}{given === 'sine' ? `cos θ = ${cos}` : `sin θ = ${sin}`}.</p>}
            {includeTangent && given !== 'tangent' && <p>Since cos θ = {cos} is nonzero,
                tan θ = ({sin})/({cos}) = {tan}.</p>}
        </WorkedAnswer>}
    </ExerciseCard>;
}

const exactByTwelfths = {
    [-1]: {sine: '−(√6 − √2)/4', cosine: '(√6 + √2)/4', tangent: '−(2 − √3)'},
    [1]: {sine: '(√6 − √2)/4', cosine: '(√6 + √2)/4', tangent: '2 − √3'},
    [5]: {sine: '(√6 + √2)/4', cosine: '(√6 − √2)/4', tangent: '2 + √3'},
    [7]: {sine: '(√6 + √2)/4', cosine: '−(√6 − √2)/4', tangent: '−(2 + √3)'}
} as const;

function AngleIdentity({data, answer, prove}: {
    data: Extract<TrigonometricIdentityProblem, {kind: 'addition'}>; answer: boolean; prove: boolean;
}) {
    const {fn, sign, secondTwelfths} = data;
    const op = sign === 1 ? '+' : '−', cross = sign === 1 ? '−' : '+';
    const formula = {
        sine: `sin α cos β ${op} cos α sin β`,
        cosine: `cos α cos β ${cross} sin α sin β`,
        tangent: `(tan α ${op} tan β)/(1 ${cross} tan α tan β)`
    };
    const second = secondTwelfths === 2 ? 'π/6' : 'π/3';
    const coords = secondTwelfths === 2 ? {sine: '1/2', cosine: '√3/2', tangent: '1/√3'}
        : {sine: '√3/2', cosine: '1/2', tangent: '√3'};
    const substitution = {
        sine: `(√2/2)(${coords.cosine}) ${op} (√2/2)(${coords.sine})`,
        cosine: `(√2/2)(${coords.cosine}) ${cross} (√2/2)(${coords.sine})`,
        tangent: `(1 ${op} ${coords.tangent})/(1 ${cross} ${coords.tangent})`
    };
    const angle = 3 + sign * secondTwelfths;
    const value = exactByTwelfths[angle as keyof typeof exactByTwelfths][fn];
    return <ExerciseCard title={prove ? 'Prove an angle identity' : 'Apply an angle identity'}>
        {prove ? <p>For arbitrary admissible angles, prove {names[fn]}(α {op} β) = {formula[fn]}.
            {fn === 'tangent' && ' State where the identity is defined.'}</p>
            : <p>Use an angle {sign === 1 ? 'sum' : 'difference'} identity to find {names[fn]}(π/4 {op} {second}) exactly.
                Show the substitution and simplification.</p>}
        {answer && <WorkedAnswer>
            {prove ? <>
                <p>Rotation by α takes e₁ = (1, 0) to (cos α, sin α) and e₂ = (0, 1)
                    to the positive perpendicular (−sin α, cos α).</p>
                <p>The point for {sign === 1 ? 'β' : '−β'} is (cos β, {sign === 1 ? 'sin β' : '−sin β'}).
                    Applying the rotation to both basis components gives x = {formula.cosine} and y = {formula.sine}.</p>
                {fn !== 'tangent' ? <p>The {fn === 'sine' ? 'y' : 'x'}-coordinate is {names[fn]}(α {op} β),
                    establishing the identity.</p> : <p>For tangent, assume cos α, cos β and cos(α {op} β) are nonzero.
                    Divide y by x, then divide the numerator and denominator by cos α cos β. This gives
                    {' '}{formula.tangent}. The new denominator is nonzero because x = cos(α {op} β) is nonzero.</p>}
            </> : <>
                <p>Use {names[fn]}(α {op} β) = {formula[fn]}.</p>
                <p>{names[fn]}(π/4 {op} {second}) = {substitution[fn]} = {value}.</p>
                {fn === 'tangent' && <p>Both input tangents exist, and 1 {cross} {coords.tangent} is nonzero,
                    so the result is defined.</p>}
            </>}
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function TrigonometricIdentityTask({mode, data, answer}: {
    mode: 'proof' | 'application'; data: TrigonometricIdentityProblem; answer: boolean;
}) {
    switch (data.kind) {
        case 'pythagorean-proof': return <PythagoreanProof data={data} answer={answer} />;
        case 'recover': return <RecoverRatio data={data} answer={answer} />;
        case 'addition': return <AngleIdentity data={data} prove={mode === 'proof'} answer={answer} />;
    }
}
