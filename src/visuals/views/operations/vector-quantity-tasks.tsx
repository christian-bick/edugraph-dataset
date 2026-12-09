import type {PlaneVector} from '../../../types/geometric-vector-pair-problems.ts';
import type {AppliedVectorQuantityProblem, GeometricVectorQuantityProblem} from '../../../types/vector-quantity-problems.ts';
import {isAppliedVectorQuantity, isGeometricVectorQuantity} from '../../../types/problem-guards/vector-quantity.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {SquareCoordinateGrid} from './square-coordinate-grid.tsx';

type Props = {data: GeometricVectorQuantityProblem; answer: boolean};
const units = {velocity: 'm/s', displacement: 'm', force: 'N'};
const integer = (n: number) => String(n).replace('-', '−');
const pair = ([x, y]: PlaneVector) => '(' + integer(x) + ', ' + integer(y) + ')';
const components = ([x, y]: PlaneVector) => '⟨' + integer(x) + ', ' + integer(y) + '⟩';
const horizontal = (x: number) => x < 0 ? 'west' : 'east';
const vertical = (y: number) => y < 0 ? 'south' : 'north';
const heading = ([x, y]: PlaneVector) => !x ? vertical(y) : !y ? horizontal(x)
    : vertical(y) + horizontal(x) + ' along a line running ' + Math.abs(x) + ' units ' + horizontal(x) + ' for every ' + Math.abs(y) + ' units ' + vertical(y);

function checkGeometric(id: string, data: GeometricVectorQuantityProblem) {
    validateProblemData(id, data, ['initial', 'terminal', 'components', 'physicalMagnitude']);
    if (!isGeometricVectorQuantity(data)) throw new ViewValidationError(id, 'Check the directed quantity, endpoints, scale and magnitude.');
}

function VectorDiagram({data, arrow}: {data: GeometricVectorQuantityProblem; arrow: boolean}) {
    const largest = Math.max(4, ...[...data.initial, ...data.terminal].map(Math.abs));
    const step = Math.max(1, Math.ceil(largest / 12)), extent = Math.ceil(largest / step) + 1;
    return <div className="max-w-[350px]"><SquareCoordinateGrid extent={extent}
        xLabel={step === 1 ? 'x' : 'x/' + step} yLabel={step === 1 ? 'y' : 'y/' + step}>{({x, y}) =>
        arrow && <g aria-label="Directed arrow from A to B">
            <defs><marker id="quantity-vector-tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4" markerHeight="4" orient="auto">
                <path d="M 0 0 L 10 5 L 0 10 Z" fill="#075985"/></marker></defs>
            <line x1={x(data.initial[0] / step)} y1={y(data.initial[1] / step)} x2={x(data.terminal[0] / step)}
                y2={y(data.terminal[1] / step)} stroke="#075985" strokeWidth="3.5" markerEnd="url(#quantity-vector-tip)"/>
            {[data.initial, data.terminal].map((p, i) => <text key={i} x={x(p[0] / step) + 4}
                y={y(p[1] / step) - 7} fontSize="18" fontWeight="bold" fill="#0c4a6e">{i ? 'B' : 'A'}</text>)}
        </g>}</SquareCoordinateGrid></div>;
}

export function VectorQuantityClassify({data, answer, seed = 0}: Props & {seed?: number}) {
    checkGeometric('vector-quantity-classify', data);
    const unit = units[data.quantity], scalar = data.scalarReading + ' ' + unit, directed = data.physicalMagnitude + ' ' + unit;
    const direction = heading(data.heading);
    const reports = {
        velocity: ['A speedometer reads ' + scalar + '.', 'A cyclist moves at ' + directed + ', heading ' + direction + '.'],
        displacement: ['A trail log records ' + scalar + ' of distance traveled.', 'A marker is displaced ' + directed + ' ' + direction + '.'],
        force: ['A gauge reads a force magnitude of ' + scalar + '.', 'A cable pulls with a force of ' + directed + ' ' + direction + '.']
    }[data.quantity];
    const vectorFirst = seed % 2 !== 0;
    return <ExerciseCard title="Which report specifies a vector?">
        <p>A. {reports[vectorFirst ? 1 : 0]}</p><p>B. {reports[vectorFirst ? 0 : 1]}</p>
        <p>Classify the reported quantities as scalar or vector. Explain which information determines your choice.</p>
        {answer && <WorkedAnswer><p>{vectorFirst ? 'A' : 'B'} specifies a vector. It gives both the magnitude {directed} and its direction, {direction}.</p>
            <p>{vectorFirst ? 'B' : 'A'} reports a scalar. Its value {scalar} describes a magnitude alone.</p></WorkedAnswer>}
    </ExerciseCard>;
}

export function VectorDirectedSegmentDraw({data, answer}: Props) {
    checkGeometric('vector-directed-segment-draw', data);
    const unit = units[data.quantity], direction = heading(data.heading);
    return <ExerciseCard title="Draw the directed quantity">
        <p>Represent a {data.quantity} of {data.physicalMagnitude} {unit} directed {direction}. Each grid square represents {data.unitsPerSquare} {unit}.
            East is right and north is up. Choose a starting point and draw an arrow to scale.</p>
        <VectorDiagram data={data} arrow={answer}/>
        {answer && <WorkedAnswer><p>The arrow from A = {pair(data.initial)} to B = {pair(data.terminal)} points {direction}.
            Its length is {data.physicalMagnitude} ÷ {data.unitsPerSquare} = {data.gridMagnitude} grid squares.</p>
            <p>Moving both endpoints by the same amount gives another valid arrow.</p></WorkedAnswer>}
    </ExerciseCard>;
}

export function VectorSymbolWrite({data, answer}: Props) {
    checkGeometric('vector-symbol-write', data);
    return <ExerciseCard title="Name the arrow and its length">
        <p>The arrow runs from A to B. Use the letter <i>{data.symbol}</i> to write a conventional symbol for the directed vector
            and a separate symbol for its scalar magnitude.</p>
        <VectorDiagram data={data} arrow/>
        {answer && <WorkedAnswer><p>The bold symbol <strong>{data.symbol}</strong> denotes the directed vector.
            Its magnitude is ‖<strong>{data.symbol}</strong>‖, the scalar length of AB.</p></WorkedAnswer>}
    </ExerciseCard>;
}

export function DisplacementComponentsCompute({data, answer}: Props) {
    checkGeometric('displacement-components-compute', data);
    const {initial: a, terminal: b} = data;
    return <ExerciseCard title="Find the displacement components">
        <p>In the same Cartesian coordinate system, A = {pair(a)} is the initial point and B = {pair(b)} is the terminal point.
            Find the ordered components of the displacement from A to B.</p>
        <VectorDiagram data={data} arrow/>
        {answer && <WorkedAnswer><p>Subtract the initial coordinates from the terminal coordinates in the same order.</p>
            <p>B − A = ⟨{integer(b[0])} − ({integer(a[0])}), {integer(b[1])} − ({integer(a[1])})⟩
                {' '}= <strong>{components(data.components)}</strong>.</p></WorkedAnswer>}
    </ExerciseCard>;
}

function physicalComponents(vector: PlaneVector, unit: string) {
    const [x, y] = vector;
    return [x ? Math.abs(x) + ' ' + unit + ' ' + horizontal(x) : '', y ? Math.abs(y) + ' ' + unit + ' ' + vertical(y) : ''].filter(Boolean).join(' and ');
}

export function AppliedVectorModelSolve({data, answer}: {data: AppliedVectorQuantityProblem; answer: boolean}) {
    validateProblemData('applied-vector-model-solve', data, ['context', 'known', 'contribution', 'result']);
    if (!isAppliedVectorQuantity(data)) throw new ViewValidationError('applied-vector-model-solve', 'Check the physical roles, units and exact resultant.');
    const {context, known, contribution, result} = data;
    const unit = context === 'two-pulls' ? 'N' : context === 'hiking-legs' ? 'km' : 'm/s';
    const first = physicalComponents(known, unit), second = physicalComponents(contribution, unit);
    const task = {
        'ferry-current': {story: 'A ferry moves relative to the water with components of ' + first + '. The current carries the water ' + second + ' relative to the shore.',
            goal: 'the ferry’s velocity relative to the shore', equation: 'v(shore) = v(water) + v(current)'},
        'aircraft-wind': {story: 'A survey drone must follow a ground track with velocity components of ' + first + '. The wind moves the air ' + second + ' relative to the ground.',
            goal: 'the drone’s required velocity relative to the air', equation: 'v(ground) = v(air) + v(wind), so v(air) = v(ground) − v(wind)'},
        'two-pulls': {story: 'Two cables pull a cart across level ground. The first horizontal force has components of ' + first
            + '. The second has components of ' + second + '. These are the only horizontal forces.',
            goal: 'the net horizontal force on the cart', equation: 'F(net) = F(first cable) + F(second cable)'},
        'hiking-legs': {story: 'On the first leg of a hike, the displacement has components of ' + first + '. On the second leg the displacement is ' + second + '.',
            goal: 'the displacement from the starting point to the end of the hike', equation: 'd(total) = d(first leg) + d(second leg)'}
    }[context];
    return <ExerciseCard title="Model the directed quantities">
        <p>{task.story}</p>
        <p>Take east as positive x and north as positive y. Write a vector relationship and use it to find {task.goal}.
            Give the components with directions and the magnitude with units.</p>
        {answer && <WorkedAnswer><p>{task.equation}.</p>
            <p>In east–north coordinates, {components(known)} {context === 'aircraft-wind' ? '−' : '+'} {components(contribution)}
                {' '}= {components(result)} {unit}.</p>
            <p>{physicalComponents(result, unit)} describes {task.goal}. The magnitude is
                {' '}√(({integer(result[0])})² + ({integer(result[1])})²) = <strong>{data.magnitude} {unit}</strong>.</p></WorkedAnswer>}
    </ExerciseCard>;
}
