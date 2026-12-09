import type {CoordinatePolygonMeasuresProblem, DirectedSegmentRatioProblem} from '../../../types/coordinate-measure-problems.ts';
import type {IntegerPlanePoint} from '../../../types/equations-and-slope.ts';
import type {SignedRational} from '../../../types/problems.ts';
import {isCoordinatePolygonMeasures, isDirectedSegmentRatio} from '../../../types/problem-guards/coordinate-measures.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {SquareCoordinateGrid} from '../operations/square-coordinate-grid.tsx';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {formatCoordinateScalar} from './rational-coordinate-helpers.ts';

const signed = (n: number) => String(n).replace('-', '−');
const fraction = (q: SignedRational) => formatCoordinateScalar(q).replace('-', '−');
const pointText = ({x, y}: IntegerPlanePoint) => '(' + signed(x) + ', ' + signed(y) + ')';
const vertexName = (index: number) => String.fromCharCode(65 + index);
const edgeName = (index: number, count: number) => vertexName(index) + vertexName((index + 1) % count);

function CoordinateDiagram({vertices, divisionPoint}: {
    vertices: readonly IntegerPlanePoint[];
    divisionPoint?: DirectedSegmentRatioProblem['divisionPoint'];
}) {
    const largest = Math.max(1, ...vertices.flatMap(p => [Math.abs(p.x), Math.abs(p.y)]));
    const step = Math.max(1, Math.ceil(largest / 12)), extent = Math.ceil(largest / step) + 1;
    const segment = vertices.length === 2;
    return <div className="max-w-[320px]"><SquareCoordinateGrid extent={extent}
        xLabel={step === 1 ? 'x' : 'x/' + step} yLabel={step === 1 ? 'y' : 'y/' + step}>{({x, y}) => {
        const px = (value: number) => x(value / step), py = (value: number) => y(value / step);
        const a = vertices[0]!, b = vertices[1]!;
        return <>{segment ? <>
            <defs><marker id="segment-direction" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 Z" fill="#1e40af"/></marker></defs>
            <line x1={px(a.x)} y1={py(a.y)} x2={px(b.x)} y2={py(b.y)} stroke="#1e40af" strokeWidth="3" markerEnd="url(#segment-direction)"/>
        </> : <polygon points={vertices.map(p => px(p.x) + ',' + py(p.y)).join(' ')}
            fill="#dbeafe" fillOpacity=".45" stroke="#1e40af" strokeWidth="3"/>}
            {vertices.map((p, i) => <g key={i}><circle cx={px(p.x)} cy={py(p.y)} r="3" fill="#1e40af"/>
                <text x={px(p.x) + 5} y={py(p.y) - 6} fontSize="18" fontWeight="bold" fill="#1e3a8a">{vertexName(i)}</text></g>)}
            {divisionPoint && <g aria-label="Division point P"
                transform={'translate(' + px(divisionPoint.x.numerator / divisionPoint.x.denominator) + ','
                    + py(divisionPoint.y.numerator / divisionPoint.y.denominator) + ')'}>
                <circle r="5" fill="#047857"/><text x="5" y="16" fontSize="18" fontWeight="bold" fill="#065f46">P</text></g>}
        </>;
    }}</SquareCoordinateGrid></div>;
}

export function CoordinateSegmentDivision({data, answer}: {data: DirectedSegmentRatioProblem; answer: boolean}) {
    validateProblemData('coordinate-segment-division', data, ['start', 'end', 'firstShare', 'secondShare', 'divisionPoint']);
    if (!isDirectedSegmentRatio(data)) throw new ViewValidationError('coordinate-segment-division', 'Check the ordered endpoints, positive shares and exact internal division.');
    const {start, end, firstShare: m, secondShare: n, displacement, fractionFromStart, divisionPoint: p} = data;
    return <ExerciseCard title="Divide the directed segment">
        <p>From A = {pointText(start)} to B = {pointText(end)}, find the coordinates of the point P for which AP : PB = {m} : {n}.</p>
        <CoordinateDiagram vertices={[start, end]} divisionPoint={answer ? p : undefined}/>
        {answer && <WorkedAnswer>
            <p>From A to B the displacement is B − A = {pointText(displacement)}. Take {m} of the {m} + {n} equal shares from A.</p>
            <p>P = A + {fraction(fractionFromStart)}(B − A) = {pointText(start)} + {fraction(fractionFromStart)} · {pointText(displacement)}
                {' '}= <strong>({fraction(p.x)}, {fraction(p.y)})</strong>.</p>
            <p>The fraction from A is between 0 and 1, so P lies inside AB. From B back to P the remaining {n} shares give BP : PA = {n} : {m}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

function PolygonCalculation({data}: {data: CoordinatePolygonMeasuresProblem}) {
    const count = data.vertices.length;
    if (data.profile === 'perimeter') {
        const {integerPart, radicals} = data.perimeter;
        const terms = [...(integerPart ? [String(integerPart)] : []),
            ...radicals.map(r => (r.count === 1 ? '' : String(r.count)) + '√' + r.radicand)];
        return <><p>Use the coordinate changes along each edge. Its length is √(Δx² + Δy²).</p>
            <ul>{data.edges.map((e, i) => <li key={i}>{edgeName(i, count)} has displacement {pointText({x: e.dx, y: e.dy})}.
                {' '}Its length is √{e.squaredLength}{e.integerLength !== null && ' = ' + e.integerLength}.</li>)}</ul>
            <p>Add all edges, including {edgeName(count - 1, count)}. Perimeter = {data.edges.map(e => e.integerLength ?? '√' + e.squaredLength).join(' + ')}
                {' '}= <strong>{terms.join(' + ')} units</strong>.</p></>;
    }
    return <><p>For each directed edge from (x₁, y₁) to (x₂, y₂), use x₁y₂ − y₁x₂. Include the edge back to A.</p>
        <ul>{data.products.map((term, i) => <li key={i}>{edgeName(i, count)} contributes {signed(term.forward)} − ({signed(term.reverse)}).</li>)}</ul>
        <p>Adding the signed products gives twice the signed area, {signed(data.signedDoubleArea)}.
            The area is |{signed(data.signedDoubleArea)}| ÷ 2 = <strong>{fraction(data.area)} square units</strong>.</p></>;
}

export function CoordinatePolygonMeasurement({data, answer}: {data: CoordinatePolygonMeasuresProblem; answer: boolean}) {
    validateProblemData('coordinate-polygon-measurement', data, ['profile', 'vertices']);
    if (!isCoordinatePolygonMeasures(data)) throw new ViewValidationError('coordinate-polygon-measurement', 'Check the cyclic boundary, shape and exact measure.');
    const shape = data.profile === 'perimeter' ? 'polygon' : data.profile === 'triangle-area' ? 'triangle' : 'rectangle';
    const measure = data.profile === 'perimeter' ? 'perimeter' : 'area';
    return <ExerciseCard title={'Find the ' + measure}>
        <p>The {shape} has these vertices in boundary order: {data.vertices.map((p, i) => vertexName(i) + ' = ' + pointText(p)).join(', ')}.</p>
        <p>Use the coordinates to find its {measure}. Include the units in your answer.</p>
        <CoordinateDiagram vertices={data.vertices}/>
        {answer && <WorkedAnswer><PolygonCalculation data={data}/></WorkedAnswer>}
    </ExerciseCard>;
}
