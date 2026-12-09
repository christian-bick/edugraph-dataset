import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {FactoredPolynomialProduct, Polynomial} from '../polynomial-operation-display.tsx';
import {SinusoidalGraphTask} from '../../geometry/sinusoidal-model-tasks.tsx';
import {CoordinatePlot, ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {SymbolicFunctionGraphingViewSchema, type SymbolicFunctionGraphingViewConfig} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'symbolic-function-graphing'>;

function SymbolicFunctionGraphing({payload, config}: {payload: Payload; config: SymbolicFunctionGraphingViewConfig}) {
    const data = payload.problem.data;
    if ('kind' in data) {
        return <SinusoidalGraphTask data={data} answer={payload.isSolutionView} technology={config.technology} />;
    }
    const {realZeros, coefficients, leadingCoefficient, symbol} = data;
    const intercepts = data.factors.flatMap(factor => factor.kind === 'linear' ? [factor] : []);
    const xs = new Set(realZeros);
    const span = Math.max(2, ...realZeros.map(Math.abs)) + 1;
    for (let i = 0; i <= 144; i++) xs.add((i - 72) * span / 72);
    const points = [...xs].sort((a, b) => a - b).map(x => ({
        x, y: coefficients.reduceRight((value, coefficient) => value * x + coefficient, 0)
    }));
    const zeros = realZeros.map(x => ({x, y: 0}));
    const odd = (coefficients.length - 1) % 2 !== 0;
    const right = leadingCoefficient > 0;
    const left = odd ? !right : right;

    return <ExerciseCard title={config.expression ? 'Graph the polynomial function' : 'Sketch the polynomial from its zeros'}>
        <p>f({symbol}) = {data.sourceForm === 'factored' ? <FactoredPolynomialProduct data={data} />
            : <Polynomial values={coefficients} symbol={symbol} />}</p>
        {!config.expression && <p>{realZeros.length ? `The real zeros are ${realZeros.join(', ')}.` : 'There are no real zeros.'}</p>}
        <p>{config.technology ? 'Plot the function with a graphing tool and mark its real intercepts and the directions of its tails.'
            : 'Sketch the graph and show the directions of its tails. Label every real intercept you find and show where the curve crosses or touches the axis.'}</p>
        {payload.isSolutionView && <>
            <CoordinatePlot scalePoints={points} line={points} points={zeros} labeledPoints={zeros}
                xLabel={symbol} yLabel={`f(${symbol})`} />
            <WorkedAnswer>
                <p>The degree is {coefficients.length - 1}, and the leading coefficient is {leadingCoefficient}.
                    The left tail goes {left ? 'up' : 'down'} and the right tail goes {right ? 'up' : 'down'}.</p>
                {intercepts.length ? intercepts.map(({root, multiplicity}) => <p key={root}>
                    At {symbol} = {root}, multiplicity {multiplicity} makes the graph
                    {' '}{multiplicity % 2 === 0 ? 'touch the axis and turn' : 'cross the axis'}.
                </p>) : <p>The graph has no real zeros.</p>}
            </WorkedAnswer>
        </>}
    </ExerciseCard>;
}

const View = withConfig(SymbolicFunctionGraphingViewSchema, SymbolicFunctionGraphing);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
