import type {ConicResidual, CoordinateCircleEquation, CoordinateConicEquation, CoordinateConicRelationsProblem,
    CoordinateFocalEquation, CoordinateParabolaEquation} from '../../../types/coordinate-conic-problems.ts';
import type {IntegerPlanePoint} from '../../../types/equations-and-slope.ts';
import {isCoordinateConicRelations} from '../../../types/problem-guards/coordinate-conic.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {SquareCoordinateGrid} from '../operations/square-coordinate-grid.tsx';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

type Props = {data: CoordinateConicRelationsProblem; answer: boolean};
const signed = (n: number) => String(n).replace('-', '−');
const pointText = ({x,y}: IntegerPlanePoint) => '(' + signed(x) + ', ' + signed(y) + ')';
const shift = (variable: string, value: number) => value === 0 ? variable : variable + (value < 0 ? ' + ' : ' − ') + Math.abs(value);
const square = (variable: string, value: number) => value === 0 ? variable + '²' : '(' + shift(variable,value) + ')²';
const centeredSquares = (p: IntegerPlanePoint) => square('x',p.x) + ' + ' + square('y',p.y);
const root = (circle: CoordinateCircleEquation) => circle.radius.kind === 'integer' ? signed(circle.radius.value) : '√' + circle.radius.radicand;
function expanded(e: ConicResidual, constant = true) {
    const terms = [[e.xx,'x²'],[e.xy,'xy'],[e.yy,'y²'],[e.x,'x'],[e.y,'y'],[constant ? e.constant : 0,'']] as const;
    return terms.filter(([n]) => n !== 0).map(([n,s], i) => (n < 0 ? (i ? ' − ' : '−') : (i ? ' + ' : ''))
        + (s && Math.abs(n) === 1 ? '' : Math.abs(n)) + s).join('') || '0';
}
function validate(id: string, data: CoordinateConicRelationsProblem) {
    validateProblemData(id,data,['derivation','recovery']);
    if (!isCoordinateConicRelations(data)) throw new ViewValidationError(id,'The geometric data, exact implicit equation and completion steps must agree.');
}

function GivenGeometry({d}: {d: CoordinateConicEquation}) {
    const markers: readonly (readonly [string,IntegerPlanePoint])[] = d.kind === 'circle' ? [['C',d.center]]
        : d.kind === 'parabola' ? [['F',d.focus]] : [['F₋',d.foci[0]],['F₊',d.foci[1]]];
    const bound = d.kind === 'circle' ? Math.max(Math.abs(d.center.x),Math.abs(d.center.y)) + Math.sqrt(d.radiusSquared)
        : d.kind === 'parabola' ? Math.abs(d.directrix.value) : 0;
    const extent = Math.ceil(Math.max(4,bound,...markers.flatMap(([,p]) => [Math.abs(p.x),Math.abs(p.y)]))) + 1;
    return <div className="w-full max-w-[264px]"><SquareCoordinateGrid extent={extent}>{({x,y}) => <>
        {d.kind === 'circle' && <circle cx={x(d.center.x)} cy={y(d.center.y)} r={x(Math.sqrt(d.radiusSquared))-x(0)}
            stroke="#1d4ed8" strokeWidth="2.5" fill="none"/>}
        {d.kind === 'parabola' && <line aria-label="Directrix"
            x1={x(d.directrix.coordinate === 'x' ? d.directrix.value : -extent)} x2={x(d.directrix.coordinate === 'x' ? d.directrix.value : extent)}
            y1={y(d.directrix.coordinate === 'y' ? d.directrix.value : -extent)} y2={y(d.directrix.coordinate === 'y' ? d.directrix.value : extent)}
            stroke="#b45309" strokeWidth="3" strokeDasharray="8 4"/>}
        {markers.map(([label,p]) => <g key={label}><circle cx={x(p.x)} cy={y(p.y)} r="5" fill="#1e40af"/>
            <text x={x(p.x)+6} y={y(p.y)-7} fill="#1e3a8a" fontSize="19" fontWeight="bold">{label}</text></g>)}
    </>}</SquareCoordinateGrid></div>;
}
function CircleDerivation({d}: {d: CoordinateCircleEquation}) {
    return <><p>For a variable point P = (x, y), the horizontal and vertical displacements from C are {shift('x',d.center.x)} and {shift('y',d.center.y)}.
        Their absolute values are the legs of a right triangle, and CP is its hypotenuse.</p>
        <p>By the Pythagorean theorem, CP² = {centeredSquares(d.center)}. On the circle CP = {root(d)}, hence
            {' '}<strong>{centeredSquares(d.center)} = {d.radiusSquared}</strong>.</p>
        <p>Conversely, any real pair satisfying the equation has this squared distance from C. Distance is nonnegative, so CP equals the given radius and P lies on the circle.</p></>;
}
function ParabolaDerivation({d}: {d: CoordinateParabolaEquation}) {
    const horizontal = d.axis === 'horizontal', u = horizontal ? 'x' : 'y', v = horizontal ? 'y' : 'x';
    const uv = d.vertex[u], vv = d.vertex[v], variable = uv === 0 ? u : '(' + shift(u,uv) + ')';
    return <><p>The focus distance is √({centeredSquares(d.focus)}). The perpendicular distance to the directrix
        is |{shift(d.directrix.coordinate,d.directrix.value)}|. Set these equal for P = (x, y).</p>
        <p>The vertex lies midway from the focus to its perpendicular foot on the directrix, at {pointText(d.vertex)}.
            Put u = {shift(u,uv)}, v = {shift(v,vv)}, and p = {signed(d.focalOffset)}. The focus is at u = p, v = 0 and the directrix is u = −p.</p>
        <p>Squaring gives (u − p)² + v² = (u + p)². Cancel u² and p² to get v² = 4pu, or
            {' '}<strong>{square(v,vv)} = {signed(d.fourP)}{variable}</strong>.</p>
        <p>Both original distances are nonnegative. Taking their nonnegative square roots recovers equality, so every solution is equidistant from the focus and the directrix.</p></>;
}
function FocalDerivation({d}: {d: CoordinateFocalEquation}) {
    const u = d.axis === 'horizontal' ? 'x' : 'y', v = d.axis === 'horizontal' ? 'y' : 'x';
    const ellipse = d.kind === 'ellipse', sign = ellipse ? ' + ' : ' − ';
    return <><p>Measure from the midpoint {pointText(d.center)}. Put u = {shift(u,d.center[u])} along the focal axis
        and v = {shift(v,d.center[v])} perpendicular to it. Half the focal separation is c = {d.c}, and half the defining constant is a = {d.a}.</p>
        <p>For P = (x, y), write D₋ = √((u + c)² + v²) and D₊ = √((u − c)² + v²).
            Subtracting squares gives D₋² − D₊² = 4cu.</p>
        {ellipse ? <>
            <p>D₋ + D₊ = 2a, so D₋ − D₊ = 2cu/a. Thus D₊ = a − cu/a. Squaring gives (u − c)² + v² = (a − cu/a)².</p>
            <p>Cancel the linear terms and write b² = a² − c² = {d.bSquared}. Then (b²/a²)u² + v² = b².</p>
        </> : <>
            <p>Let t = |u|. The farther and nearer distances differ by 2a and their squares differ by 4ct.
                Their sum is therefore 2ct/a, and the nearer distance is ct/a − a. Squaring gives (t − c)² + v² = (ct/a − a)².</p>
            <p>Cancel the linear terms and write b² = c² − a² = {d.bSquared}. Since t² = u², (b²/a²)u² − v² = b².</p>
        </>}
        <p>Divide by b². The Cartesian equation is <strong>{square(u,d.center[u])}/{d.aSquared}{sign}{square(v,d.center[v])}/{d.bSquared} = 1</strong>.</p>
        {ellipse ? <p>Conversely this equation forces |u| ≤ a. Since c &lt; a, both a ± cu/a are positive.
            They recover the two nonnegative distances, whose sum is 2a = {d.distanceConstant}.</p>
            : <p>Conversely the equation forces |u| ≥ a. Since c &gt; a, ct/a − a is positive.
                The distances are ct/a + a and ct/a − a. Their absolute difference is {d.distanceConstant} on both branches u ≥ a and u ≤ −a.</p>}
    </>;
}
export function ConicEquationDerivation({data,answer}: Props) {
    validate('conic-equation-derivation',data);
    const d = data.derivation;
    return <ExerciseCard title={'Derive the equation of the ' + d.kind}>
        <div className="flex flex-wrap items-center gap-4"><GivenGeometry d={d}/><div className="min-w-[220px] flex-1">
            {d.kind === 'circle' ? <p>The center is C = {pointText(d.center)} and the radius is {root(d)}.</p>
                : d.kind === 'parabola' ? <p>The focus is F = {pointText(d.focus)}. The dashed directrix is {d.directrix.coordinate} = {signed(d.directrix.value)}.</p>
                    : <p>The foci are F₋ = {pointText(d.foci[0])} and F₊ = {pointText(d.foci[1])}. The {d.kind === 'ellipse' ? 'sum' : 'absolute difference'}
                        {' '}of the distances to the foci is {d.distanceConstant}.</p>}
        </div></div>
        <p>For a variable point P = (x, y), {d.kind === 'circle' ? 'use the Pythagorean theorem' : 'use the defining distances'} to derive an equation.
            Explain why its real solutions are exactly the points of this {d.kind}.</p>
        {answer && <WorkedAnswer>{d.kind === 'circle' ? <CircleDerivation d={d}/> : d.kind === 'parabola' ? <ParabolaDerivation d={d}/> : <FocalDerivation d={d}/>}</WorkedAnswer>}
    </ExerciseCard>;
}
export function CircleEquationParameterRecovery({data,answer}: Props) {
    validate('circle-equation-parameter-recovery',data);
    const {circle,expanded:given,leadingFactor,addX,addY,rightBeforeCompleting} = data.recovery;
    return <ExerciseCard title="Recover the center and radius">
        <p className="text-xl">{expanded(given)} = 0</p>
        <p>Complete the square in both variables. State the center and the positive radius of this circle in the Cartesian plane.</p>
        {answer && <WorkedAnswer>
            <p>{leadingFactor !== 1 ? 'Divide by ' + signed(leadingFactor) + ' and move the constant to the right.' : 'Move the constant to the right.'}
                {' '}{expanded(circle.residual,false)} = {signed(rightBeforeCompleting)}.</p>
            <p>For x, square half the coefficient {signed(circle.residual.x)} to get {addX}. For y, square half the coefficient {signed(circle.residual.y)} to get {addY}.
                Add both to both sides.</p>
            <p>{centeredSquares(circle.center)} = {signed(rightBeforeCompleting)} + {addX} + {addY} = {circle.radiusSquared}.</p>
            <p>In (x − h)² + (y − k)² = r², the center is <strong>{pointText(circle.center)}</strong>, and the positive radius is <strong>{root(circle)}</strong>.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
