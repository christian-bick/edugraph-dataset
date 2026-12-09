import type {FunctionGraphsProblem, HighSchoolFunctionGraphEvidence} from '../../../types/functions-and-bivariate-statistics.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {CoordinatePlot, equationText, ExerciseCard, NumberPairsTable, WorkedAnswer} from '../quantitative-display.tsx';

type Presentation = 'formula' | 'table' | 'graph';

function Lookup({relation, answer, presentation}: {
    relation: Extract<HighSchoolFunctionGraphEvidence, {kind: 'lookup'}>; answer: boolean; presentation: Presentation;
}) {
    const {rule, asked, inDomain} = relation;
    const domain = rule.points.map(point => point.x).join(', ');
    const result = rule.points.find(point => point.x === asked);
    return <ExerciseCard title="Evaluate the function">
        {presentation === 'formula' && <p>f(x) = {equationText(rule.slope, rule.intercept)}, for x in {'{'}{domain}{'}'}.</p>}
        {presentation === 'table' && <NumberPairsTable points={rule.points} xLabel="x" yLabel="f(x)" />}
        {presentation === 'graph' && <CoordinatePlot scalePoints={rule.points} points={rule.points}
            markedEndpoints={rule.points} includeMarkedTicks xLabel="x" yLabel="f(x)" />}
        <p>Find f({asked}). Explain whether {asked} is in the domain.</p>
        {answer && <WorkedAnswer>
            {inDomain && result ? <p>{presentation === 'formula'
                ? `Substitute ${asked} for x. f(${asked}) = ${rule.slope}(${asked}) + (${rule.intercept}) = ${result.y}.`
                : `The ${presentation} gives the pair (${result.x}, ${result.y}). The input is in the domain and f(${asked}) = ${result.y}.`}</p>
                : <p>The inputs shown for f are {'{'}{domain}{'}'}. Since {asked} is outside that domain,
                    f({asked}) is undefined.</p>}
        </WorkedAnswer>}
    </ExerciseCard>;
}

function Domain({relation, answer, context}: {
    relation: Extract<HighSchoolFunctionGraphEvidence, {kind: 'context-domain'}>; answer: boolean; context?: boolean;
}) {
    const {points} = relation;
    const discrete = relation.context === 'engines';
    const max = points.at(-1)!.x;
    const xLabel = context ? discrete ? 'Engines on' : 'Time (minutes)' : 'Input x';
    const yLabel = context ? discrete ? 'Output (kW)' : 'Water (liters)' : 'Output y';
    return <ExerciseCard title="Determine the function’s domain">
        {context && <p>{discrete
            ? `A unit can run any whole number of its ${max} engines, including none. The graph gives the total power output.`
            : `A tank drains until it is empty after ${max} minutes. The graph gives the water remaining during that period.`}</p>}
        <CoordinatePlot scalePoints={points} points={discrete ? points : []} line={discrete ? [] : points}
            xLabel={xLabel} yLabel={yLabel} markedEndpoints={discrete ? points : [points[0]!, points.at(-1)!]} includeMarkedTicks />
        <p>What is the domain of the function shown? Explain the role of the endpoints and the inputs between them.</p>
        {answer && <WorkedAnswer>
            <p>{discrete
                ? `The domain is {${points.map(point => point.x).join(', ')}}. Each plotted point contributes just one input. No input lies between those dots.`
                : `The domain is [0, ${max}]. Every input between the endpoints has a point on the line. The two closed endpoints are included.`}</p>
            {context && <p>{discrete ? 'The number of running engines is a whole number from zero to the capacity of the unit.'
                : 'The model covers all elapsed times from the beginning of draining through the instant the tank is empty.'}</p>}
        </WorkedAnswer>}
    </ExerciseCard>;
}

function Parity({relation, answer, presentation}: {
    relation: Extract<HighSchoolFunctionGraphEvidence, {kind: 'parity'}>; answer: boolean; presentation: Presentation;
}) {
    const {factor, constant, property, expected} = relation;
    const even = property === 'even';
    const mixed = property === 'neither';
    const leading = factor === 1 ? '' : factor.toString();
    const rule = even ? `${leading}x² + ${constant}` : mixed ? `${leading}x + ${constant}` : `${leading}x³`;
    const evaluate = (x: number) => even ? factor * x ** 2 + constant : mixed ? factor * x + constant : factor * x ** 3;
    const points = Array.from({length: 81}, (_, i) => {
        const x = (i - 40) / 20;
        return {x, y: evaluate(x)};
    });
    if (presentation === 'graph') {
        const paired = [-1, 0, 1].map(x => ({x, y: evaluate(x)}));
        const coordinates = paired.map(({x, y}) => `(${x}, ${y})`);
        return <ExerciseCard title="Classify the function’s symmetry">
            <p>The full function has domain ℝ and continues as shown.
                Test for {expected === 'even' ? 'vertical-axis symmetry' : 'half-turn symmetry about the origin'}, then classify it.</p>
            <figure>
                <CoordinatePlot line={points} scalePoints={points} points={paired} xLabel="x" yLabel="f(x)" />
                <figcaption className="mt-1 text-base">From left to right, the marked points are {coordinates.join(', ')}.</figcaption>
            </figure>
            {answer && <WorkedAnswer>
                <p>The domain includes −x whenever it includes x.</p>
                {even && <p>Reflect the curve across the y-axis. The two sides coincide,
                    and the marked point {coordinates[2]} reflects to {coordinates[0]}. The function is even.</p>}
                {property === 'odd' && <p>Rotate the curve half a turn about the origin. The two branches coincide,
                    and the marked point {coordinates[2]} rotates to {coordinates[0]}. The function is odd.</p>}
                {mixed && <p>The marked points at −1 and 1 have different heights, so reflection across the y-axis fails.
                    A half-turn about the origin would send {coordinates[1]} to (0, {-constant}), where the graph has no point.
                    The function is neither even nor odd.</p>}
            </WorkedAnswer>}
        </ExerciseCard>;
    }
    return <ExerciseCard title="Classify the function’s symmetry">
        <p>f(x) = {rule} on ℝ. Check the {expected} identity and decide whether the function is even, odd or neither.</p>
        {answer && <WorkedAnswer>
            <p>The domain includes −x whenever it includes x.</p>
            {even && <p>The graph reflects across the vertical axis because f(−x) = {leading}(−x)² + {constant} = f(x).
                The function is even.</p>}
            {property === 'odd' && <p>Since f(−x) = {leading}(−x)³ = −f(x), a half-turn about the origin maps the graph onto itself.
                The function is odd.</p>}
            {mixed && <p>At x = 1, f(1) = {evaluate(1)} and f(−1) = {evaluate(-1)}.
                The latter is neither f(1) nor −f(1). The function is neither even nor odd.</p>}
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function HighSchoolFunctionTask({mode, data, answer, presentation = 'formula', context}: {
    mode: 'Value' | 'Notation' | 'Domain' | 'Parity'; data: FunctionGraphsProblem; answer: boolean;
    presentation?: Presentation; context?: boolean;
}) {
    const {relation} = data;
    if (mode === 'Value' && relation.kind === 'lookup') return <Lookup relation={relation} answer={answer} presentation={presentation} />;
    if (mode === 'Domain' && relation.kind === 'context-domain') return <Domain relation={relation} answer={answer} context={context} />;
    if (mode === 'Parity' && relation.kind === 'parity') return <Parity relation={relation} answer={answer} presentation={presentation} />;
    if (mode === 'Notation' && relation.kind === 'notation-context') return <ExerciseCard title="Interpret a function statement">
        <p>T(t) gives the air temperature in degrees Celsius t hours after sunrise. The measurement record contains
            {' '}T({relation.time}) = {relation.degrees}.</p>
        <p>What does that statement mean? Name the values and units of both quantities.</p>
        {answer && <WorkedAnswer><p>{relation.time} hours after sunrise, the air temperature is {relation.degrees} °C.
            The input is elapsed time, and the output is air temperature.</p></WorkedAnswer>}
    </ExerciseCard>;
    throw new ViewValidationError('high-school-function-task', 'Expected the matching function evidence.');
}
