import type {PlaneLine, PlanarLinearSystemProblem} from '../../../types/equations-and-slope.ts';
import type {SignedRational} from '../../../types/problems.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {SquareCoordinateGrid} from './square-coordinate-grid.tsx';
import {exactNumericValue} from './numerical-power-expression-format.tsx';

const colors = ['#1d4ed8', '#be185d'] as const;
const card = 'w-[680px] max-w-[96vw] space-y-3 rounded-xl border border-slate-300 bg-slate-50 p-5 text-slate-900';
const solutionClass = 'space-y-2 rounded-lg border border-emerald-300 bg-emerald-50 p-3';
type StoreItem = Readonly<{singular: string; plural: string}>;
type ReceiptItems = readonly [StoreItem, StoreItem];
const countItems = (count: number, item: StoreItem) => `${count} ${count === 1 ? item.singular : item.plural}`;
const amount = ({numerator, denominator}: SignedRational) => numerator / denominator;
const term = (coefficient: number, variable: string): string => coefficient === 1 ? variable
    : coefficient === -1 ? `−${variable}` : `${coefficient}${variable}`;
const lhs = (a: number, b: number): string => a && b ? `${term(a, 'x')} ${b > 0 ? '+' : '−'} ${term(Math.abs(b), 'y')}`
    : a ? term(a, 'x') : b ? term(b, 'y') : '0';
const equation = (line: PlaneLine): string => `${lhs(line.a, line.b)} = ${line.c}`;
const subtractTerm = (c: number, a: number): string => a ? `${c} ${a > 0 ? '−' : '+'} ${term(Math.abs(a), 'x')}` : String(c);

function Equations({data}: {data: PlanarLinearSystemProblem}) {
    return <ol className="space-y-1 rounded-lg border border-slate-200 bg-white p-3">
        {data.lines.map((line, index) => <li key={index} className="font-mono" style={{color: colors[index]}}>
            {index === 0 ? 'Line 1 · ' : 'Line 2 · '}{equation(line)}
        </li>)}
    </ol>;
}

export {Equations as PlanarSystemEquations};

function Graph({data, drawLines}: {data: PlanarLinearSystemProblem; drawLines: boolean}) {
    return <SquareCoordinateGrid extent={data.extent}>
        {({x, y}) => drawLines && <>
            {data.geometry.map(({endpoints: [start, end]}, index) => <line key={index}
                x1={x(amount(start.x))} y1={y(amount(start.y))} x2={x(amount(end.x))} y2={y(amount(end.y))}
                stroke={colors[index]} strokeWidth={index === 0 ? '4' : '2.5'} strokeDasharray={index === 1 ? '6 5' : undefined} />)}
            <circle cx={x(amount(data.witness.point.x))} cy={y(amount(data.witness.point.y))} r="4" fill="#0f172a" stroke="white" />
        </>}
    </SquareCoordinateGrid>;
}

function Answer({data, approximate = false, items}: {
    data: PlanarLinearSystemProblem; approximate?: boolean; items?: ReceiptItems;
}) {
    if (data.solution.kind === 'none') return <p>{items
        ? 'The recorded totals are inconsistent. No pair of prices satisfies both receipts.'
        : 'No ordered pair satisfies both equations. The two lines are parallel and distinct.'}</p>;
    if (data.solution.kind !== 'one') return <p>{items
        ? 'The receipts give the same condition. The available information does not determine the two prices separately.'
        : 'The equations describe the same line. Every point on that line is a solution.'}</p>;
    const point = data.solution.point;
    if (items) return <p>A {items[0].singular} costs ${exactNumericValue(point.x)} and a {items[1].singular} costs ${exactNumericValue(point.y)}.</p>;
    return <p>There is one common point, <strong>{approximate
        ? `approximately (${data.solution.approximation.x}, ${data.solution.approximation.y})`
        : `(${exactNumericValue(point.x)}, ${exactNumericValue(point.y)})`}.</strong></p>;
}

function Witness({data}: {data: PlanarLinearSystemProblem}) {
    const {point, leftValues} = data.witness;
    return <p>At ({exactNumericValue(point.x)}, {exactNumericValue(point.y)}), the left side of equation 1 is {exactNumericValue(leftValues[0])}
        {' '}(required {data.lines[0].c}), and the left side of equation 2 is {exactNumericValue(leftValues[1])} (required {data.lines[1].c}).</p>;
}

function Method({data}: {data: PlanarLinearSystemProblem}) {
    const [first, second] = data.lines;
    if (data.substitution) {
        const {substituted} = data.substitution;
        return <>
            <p>Rearrange equation 1 to obtain <strong>y = {subtractTerm(first.c, first.a)}</strong>.</p>
            <p>Substitute for y in equation 2. This gives
                {' '}<strong>{term(second.a, 'x')} + {second.b}({subtractTerm(first.c, first.a)}) = {second.c}</strong>.
                Simplifying gives <strong>{equation(substituted)}</strong>.</p>
            {data.solution.kind === 'one' && <p>Solving gives x = {exactNumericValue(data.solution.point.x)}.
                Substitute into y = {subtractTerm(first.c, first.a)} to get y = {exactNumericValue(data.solution.point.y)}.</p>}
        </>;
    }
    const {leftMultiplier, rightMultiplier, remainder} = data.elimination;
    return <>
        <p>Multiply equation 1 by {leftMultiplier} and equation 2 by {rightMultiplier}, then add. The result is
            {' '}<strong>{equation(remainder)}</strong>.</p>
        {data.solution.kind === 'one' && <p>Divide by {remainder.a || remainder.b} to obtain
            {' '}{remainder.a ? `x = ${exactNumericValue(data.solution.point.x)}` : `y = ${exactNumericValue(data.solution.point.y)}`}.
            Use that value in equation 1 to find the other coordinate.</p>}
    </>;
}

function Inspection({data}: {data: PlanarLinearSystemProblem}) {
    if (data.solution.kind === 'none') return <p>After removing any common factor on the second left side, the two expressions on the left agree but the constants differ. They cannot both hold.</p>;
    if (data.solution.kind === 'all-on-line') return <p>The second equation is a nonzero multiple of the first, so their solution sets are identical.</p>;
    if (data.lines[1].b === 0) return <p>The second equation fixes x immediately. Using that x in the first equation determines y.</p>;
    return <p>The terms in x are opposites. Adding the two displayed left sides leaves 2y, so y is half the sum of the two totals. Either equation then fixes x.</p>;
}

function ModelPremises({data, items}: {data: PlanarLinearSystemProblem; items?: ReceiptItems}) {
    if (items) {
        const [first, second] = data.lines;
        const [leftItem, rightItem] = items;
        return <>
            <p>A shop charges a fixed price per {leftItem.singular} and per {rightItem.singular}. The first receipt records
                {' '}{countItems(first.a, leftItem)} and {countItems(first.b, rightItem)} for ${first.c}.
                The second receipt records {countItems(second.a, leftItem)} and {countItems(second.b, rightItem)} for ${second.c}.</p>
            <p>Define two price variables and write a system from the receipts. Use it to decide what the prices could be.</p>
        </>;
    }
    return <>
        <ul className="space-y-1 rounded-lg border border-slate-200 bg-white p-3" data-role="premises">
            {data.geometry.map(({definingPoints}, index) => <li key={index}>Line {index + 1} passes through
                {' '}{definingPoints.map(({x, y}) => `(${x}, ${y})`).join(' and ')}.</li>)}
        </ul>
        <p>Write an equation for each line. Solve the resulting system to decide whether, and where, the two lines meet.</p>
    </>;
}

export function PlanarSystemExercise({data, solved, items}: {
    data: PlanarLinearSystemProblem; solved: boolean; items?: ReceiptItems;
}) {
    if (data.profile === 'trials' || data.profile === 'method-comparison') {
        throw new ViewValidationError('planar-linear-system', 'Use the trial or method-comparison exercise for this profile.');
    }
    const titles = {correspondence: 'Explain common solutions on two graphs', estimate: 'Graph a system and estimate its solution',
        substitution: 'Solve a system by substitution', elimination: 'Solve a system by elimination', inspection: 'Find the joint solution set by inspection',
        model: items ? 'Find the prices from two receipts' : 'Find where two lines meet'};
    const prompts = {
        correspondence: 'Use the graph and both equations to explain why points on both lines are exactly the solutions of the system.',
        estimate: 'Plot both lines on the same axes and estimate where they meet. Report the coordinates to the nearest tenth.',
        substitution: 'Solve the two equations by substitution and check the joint solution set.',
        elimination: 'Solve the two equations by elimination and check the joint solution set.',
        inspection: 'Decide how many solutions the two equations share. Use the visible structure of the equations to justify your answer.',
        model: ''
    };
    const graph = data.profile === 'correspondence' || data.profile === 'estimate';
    const algebra = data.profile === 'substitution' || data.profile === 'elimination' || data.profile === 'model';
    return <main className={card}>
        <h1 className="text-xl font-semibold">{titles[data.profile]}</h1>
        {data.profile === 'model' ? <ModelPremises data={data} items={items} /> : <>
            <Equations data={data} />
            <p>{prompts[data.profile]}</p>
        </>}
        {graph && <Graph data={data} drawLines={solved || data.profile === 'correspondence'} />}
        {solved && <section className={solutionClass} data-role="solution">
            {data.profile === 'correspondence' && <>
                <p>A point is on a line exactly when its coordinates satisfy that line’s equation. Being on both means
                    satisfying the two equations at once. Conversely, satisfying both places the point on both graphs.</p>
                <Witness data={data} />
            </>}
            {data.profile === 'model' && <>
                {items ? <p>Let x be the price of one {items[0].singular} and y the price of one {items[1].singular}, in dollars.</p>
                    : <p>Use the ordered pairs to find each slope and vertical intercept, with x and y as the Cartesian coordinates.</p>}
                <Equations data={data} />
            </>}
            {data.profile === 'inspection' && <Inspection data={data} />}
            {algebra && <Method data={data} />}
            {(algebra || data.profile === 'inspection') && data.solution.kind === 'one' && <Witness data={data} />}
            <Answer data={data} approximate={data.profile === 'estimate'} items={items} />
        </section>}
    </main>;
}
