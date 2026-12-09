import type {ComplexPlaneCoordinateProblem, ComplexPlaneSegmentProblem} from '../../../types/complex-plane-problems.ts';
import {realSurd, toExactPoint} from '../../../types/complex-plane-problems.ts';
import {isComplexPlaneCoordinate, isComplexPlaneSegment} from '../../../types/problem-guards/complex-plane.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {ComplexGrid, exactComplex, exactSurd, origin, polarExpression, type Edge} from './complex-plane-display.tsx';

type CoordinateProps = {data: ComplexPlaneCoordinateProblem; answer: boolean};
function CoordinateDiagram({data: {polar}, point}: {data: ComplexPlaneCoordinateProblem; point: 'hidden' | 'given' | 'solution'}) {
    const marked = point !== 'hidden', solution = point === 'solution';
    const z = polar.point, projection = {...z, imaginary: realSurd(0)};
    const edges: Edge[] = marked && polar.radius > 0 ? [
        {from: origin, to: z, solution, arrow: true}, {from: z, to: projection, dashed: true},
        {from: z, to: {...z, real: realSurd(0)}, dashed: true}
    ] : [];
    return <ComplexGrid extent={7} markers={marked ? [{point: z, label: 'z', solution}] : []} edges={edges}/>;
}
export function ComplexPointPlot({data, answer}: CoordinateProps) {
    if (!isComplexPlaneCoordinate(data)) throw new ViewValidationError('complex-plane-point-plot', 'Expected exact consistent rectangular and polar coordinates.');
    const {polar, profile} = data, rectangular = profile === 'rectangular';
    const {point} = polar;
    return <ExerciseCard title="Plot a complex number"><p>Plot and label z = {rectangular ? exactComplex(point) : polarExpression(polar)}.
        {' '}{rectangular ? 'Use its real and imaginary parts.' : 'Measure the supplied angle from the positive real axis, counterclockwise for positive angles.'}</p>
        <CoordinateDiagram data={data} point={answer ? 'solution' : 'hidden'}/>
        {answer && <WorkedAnswer>{rectangular
            ? <p>The real part sets the horizontal coordinate {exactSurd(point.real)} and the imaginary part sets the vertical coordinate {exactSurd(point.imaginary)}.</p>
            : polar.radius ? <p>Travel {polar.radius} units along the {polar.givenAngle}° ray. The horizontal and vertical projections are {exactSurd(point.real)} and {exactSurd(point.imaginary)}.</p>
                : <p>The radius is zero, so every supplied angle places z at the origin. Zero has no argument.</p>}
            <p>The marked point is ({exactSurd(point.real)}, {exactSurd(point.imaginary)}).</p></WorkedAnswer>}
    </ExerciseCard>;
}
export function ComplexFormExplanation({data, answer}: CoordinateProps) {
    if (!isComplexPlaneCoordinate(data)) throw new ViewValidationError('complex-form-equivalence-explanation', 'Expected exact consistent axis projections.');
    const {polar} = data, {point} = polar;
    return <ExerciseCard title="Explain why the two forms agree">
        <p>Compare z = {exactComplex(point)} and w = {polarExpression(polar)}. Explain why they denote the same complex number using the two axis projections.</p>
        <CoordinateDiagram data={data} point={answer ? 'solution' : 'given'}/>
        {answer && <WorkedAnswer><p>A radius r on a ray at angle θ has horizontal projection r cos θ and vertical projection r sin θ.
            Here a = {polar.radius} cos({polar.givenAngle}°) = {exactSurd(point.real)} and b = {polar.radius} sin({polar.givenAngle}°) = {exactSurd(point.imaginary)}.</p>
            {!polar.radius && <p>Both projections vanish for every supplied angle when r = 0. No particular argument belongs to the origin.</p>}
            <p>The two forms therefore have the same ordered pair (a, b), and hence represent the same number a + bi.</p></WorkedAnswer>}
    </ExerciseCard>;
}
export function ComplexSegmentCalculation({data, answer}: {data: ComplexPlaneSegmentProblem; answer: boolean}) {
    if (!isComplexPlaneSegment(data)) throw new ViewValidationError('complex-plane-segment-calculation', 'Expected two complex endpoints and their exact segment measures.');
    const a = toExactPoint(data.start), b = toExactPoint(data.end), m = toExactPoint(data.midpoint);
    const distance = data.quantity === 'distance';
    return <ExerciseCard title={distance ? 'Find the distance in the complex plane' : 'Find the complex midpoint'}>
        <p>The segment has endpoints A = {exactComplex(a)} and B = {exactComplex(b)}. {distance
            ? 'Use the modulus of their difference to calculate the distance AB.' : 'Average the two complex endpoints. Give the midpoint M in rectangular form.'}</p>
        <ComplexGrid extent={6} markers={[{point: a, label: 'A'}, {point: b, label: 'B'}, ...(!distance && answer ? [{point: m, label: 'M', solution: true}] : [])]} edges={[{from:a,to:b}]}/>
        {answer && <WorkedAnswer>{distance ? <><p>B − A = ({exactComplex(b)}) − ({exactComplex(a)}) = {exactComplex(toExactPoint(data.difference))}.</p>
            <p>AB = |B − A| = √(({data.difference.real})² + ({data.difference.imaginary})²) = √{data.distanceSquared}
                {exactSurd(data.distance) !== '√' + data.distanceSquared && ' = ' + exactSurd(data.distance)}.</p></>
            : <><p>M = (A + B)/2. Average each component: ({data.start.real} + ({data.end.real}))/2 = {exactSurd(m.real)} and ({data.start.imaginary} + ({data.end.imaginary}))/2 = {exactSurd(m.imaginary)}.</p>
                <p>The marked midpoint is M = {exactComplex(m)}.</p></>}</WorkedAnswer>}
    </ExerciseCard>;
}
