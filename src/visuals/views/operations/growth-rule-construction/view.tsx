import {createRoot} from 'react-dom/client';
import type {FunctionPoint} from '../../../../types/functions-and-bivariate-statistics.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {CoordinatePlot, ExerciseCard, NumberPairsTable, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {growthQuantities} from '../growth-model-tasks.tsx';
import {GrowthRuleConstructionViewSchema, type GrowthRuleConstructionViewConfig} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'growth-rule-construction'>;
type Source = NonNullable<GrowthRuleConstructionViewConfig['source']>;
type Relation = Readonly<{
    family: string; multiplier: boolean; discrete: boolean; initial: number; step: number;
    firstIndex: number; lastIndex: number | null; evidence: readonly [FunctionPoint, FunctionPoint];
    points: readonly FunctionPoint[]; input: string; output: string;
}>;

const shown = (n: number) => Number(n.toPrecision(10));
function relation(data: Payload['problem']['data']): Relation {
    switch (data.kind) {
        case 'signed-affine-quantity': {
            const {relation, parameterWitness} = data;
            return {family: 'linear model', multiplier: false, discrete: false, initial: relation.intercept,
                step: relation.slope, firstIndex: 0, lastIndex: null, points: relation.points,
                evidence: [parameterWitness.first, parameterWitness.second],
                input: `${data.input.name} (${data.input.unit})`, output: `${data.output.name} (${data.output.unit})`};
        }
        case 'growth-model-law': {
            const exp = data.family === 'exponential';
            const initial = exp ? data.exponential.initial : data.affine.initial;
            const step = exp ? data.exponential.factor : data.affine.difference;
            const {quantity, unit, time} = growthQuantities[data.context];
            const points = Array.from({length: 97}, (_, i) => {
                const x = data.interval.minimum + (data.interval.maximum - data.interval.minimum) * i / 96;
                return {x, y: exp ? initial * step ** x : initial + step * x};
            });
            return {family: exp ? 'exponential model' : 'linear model', multiplier: exp, discrete: false,
                initial, step, firstIndex: data.interval.minimum, lastIndex: data.interval.maximum, points,
                evidence: [data.points[1]!, data.points[2]!], input: `Time (${time}s)`, output: `${quantity} (${unit})`};
        }
        case 'indexed-sequence': {
            const points = data.terms.map(({index, value}) => ({x: index, y: value}));
            return {family: `${data.family} sequence`, multiplier: data.family === 'geometric', discrete: true,
                initial: data.firstTerm, step: data.common, firstIndex: data.firstIndex, lastIndex: data.lastIndex,
                points, evidence: [points[1]!, points[2]!], input: 'Index n', output: 'Term value'};
        }
    }
}

function Observations({data, source}: {data: Relation; source: Source}) {
    const [u, v] = data.evidence;
    switch (source) {
        case 'graph': return <CoordinatePlot scalePoints={data.points}
            points={data.evidence} line={data.discrete ? [] : data.points}
            xLabel={data.input} yLabel={data.output} labeledPoints={data.evidence} />;
        case 'pair-table': return <figure>
            <figcaption>The ordered pairs (input, output) are ({u.x}, {u.y}) and ({v.x}, {v.y}).</figcaption>
            <NumberPairsTable points={data.evidence} xLabel={data.input} yLabel={data.output} />
        </figure>;
        case 'table': return <NumberPairsTable points={data.evidence} xLabel={data.input} yLabel={data.output} />;
        case 'words': return <p>When the input is {u.x}, the output is {u.y}.
            When the input reaches {v.x}, the output is {v.y}.</p>;
        case 'pairs': return <p>The given ordered pairs (input, output) are ({u.x}, {u.y}) and ({v.x}, {v.y}).</p>;
    }
}

export function GrowthRuleConstruction({payload, config}: {payload: Payload; config: GrowthRuleConstructionViewConfig}) {
    const data = relation(payload.problem.data);
    const [u, v] = data.evidence;
    const variable = data.discrete ? 'n' : 'x';
    const symbol = data.discrete ? 'a' : 'f';
    const offset = data.firstIndex === 0 ? variable : `(${variable} − ${data.firstIndex})`;
    const domain = `${variable} ≥ ${data.firstIndex}` + (data.lastIndex === null ? '' : `, ${variable} ≤ ${data.lastIndex}`);
    const format = (n: number) => n < 0 ? `(${n})` : String(n);
    return <ExerciseCard title="Construct the rule from the given observations">
        <p>These observations come from a {data.family}. The domain is {domain}
            {data.discrete ? ' for integer indices.' : ' for real inputs.'}</p>
        {config.source === 'graph' && payload.problem.data.kind === 'signed-affine-quantity'
            ? <figure>
                <figcaption className="mb-1 text-base"><strong>Vertical axis</strong> · {data.output}</figcaption>
                <CoordinatePlot scalePoints={data.points} line={data.points} markedEndpoints={data.evidence}
                    includeMarkedTicks xLabel={data.input} yLabel="Output" />
            </figure>
            : <Observations data={data} source={config.source ?? 'pairs'} />}
        <p>{data.discrete ? 'Write a rule for every allowed index. Use an explicit formula or state the initial term and recurrence.'
            : 'Write an equation for the output for every allowed input.'}</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>{data.multiplier
                ? <>The input gap is {v.x - u.x}. The output ratio is {v.y}/{u.y} = {shown(v.y / u.y)}.
                    Taking the positive {v.x - u.x === 1 ? 'first' : String(v.x - u.x)} root gives the factor {data.step} per input unit.</>
                : <>The change per input unit is ({v.y} − {format(u.y)})/({v.x} − {u.x}) = {data.step}.</>}</p>
            <p>Move back {u.x - data.firstIndex} steps from the first observation. The starting value is
                {' '}{data.multiplier ? <>{u.y}/{data.step}<sup>{u.x - data.firstIndex}</sup></>
                    : <>{u.y} − ({data.step}) · {u.x - data.firstIndex}</>} = {data.initial}.</p>
            <p>{symbol}({variable}) = {data.initial}{data.multiplier
                ? <> · {data.step}<sup>{offset}</sup></>
                : <> {data.step < 0 ? '−' : '+'} {Math.abs(data.step)} · {offset}</>}.</p>
            <p>The rule gives {shown(u.y)} at input {u.x} and {shown(v.y)} at input {v.x}, as required.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(GrowthRuleConstructionViewSchema, GrowthRuleConstruction);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
