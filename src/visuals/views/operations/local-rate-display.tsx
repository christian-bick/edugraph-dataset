import {isFunctionLocalRateProblem, quadraticLocalValue, type FunctionLocalRateProblem,
    type FunctionLocalRateTask} from '../../../types/function-local-rate-problems.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {CoordinatePlot} from '../quantitative-display.tsx';
import {Polynomial} from './polynomial-operation-display.tsx';

const contexts = {
    cart: {description: 'The function f gives the signed position of a test cart relative to a marker.',
        quantity: 'position', time: 'seconds', unit: 'm', rateUnit: 'm/s'},
    temperature: {description: 'The function f gives the air temperature in a chamber during a test.',
        quantity: 'temperature', time: 'hours', unit: '°C', rateUnit: '°C/h'}
} as const;
export const localRateContext = (data: FunctionLocalRateProblem) => contexts[data.context];

export function requireLocalRate(viewId: string, value: unknown, task: FunctionLocalRateTask): FunctionLocalRateProblem {
    if (!isFunctionLocalRateProblem(value) || value.task !== task) {
        throw new ViewValidationError(viewId, 'Expected the complete local-rate evidence for this task.');
    }
    return value;
}

export function LocalRateContextLine({data}: {data: FunctionLocalRateProblem}) {
    const {description, time, unit} = localRateContext(data);
    return <p>{description} Output is measured in {unit}, and t is elapsed time in {time}.
        The model applies on {data.interval[0]} ≤ t ≤ {data.interval[1]}.</p>;
}

export function LocalRateFormula({data, derivative = false}: {data: FunctionLocalRateProblem; derivative?: boolean}) {
    return <p className="font-serif text-xl">{derivative ? 'f′(t)' : 'f(t)'} = <Polynomial
        values={derivative ? [data.derivative.constant, data.derivative.slope] : data.coefficients} symbol="t" /></p>;
}

export function LocalSlopePlot({data, answer}: {data: FunctionLocalRateProblem; answer: boolean}) {
    const {at, valueAt, tangentPoints, coefficients, derivative} = data;
    const startX = Math.max(data.interval[0], at - 2), endX = Math.min(data.interval[1], at + 2);
    const xLimits = startX < derivative.zero && derivative.zero < endX ? [startX, derivative.zero, endX] : [startX, endX];
    const curve = xLimits.map(x => ({x, y: quadraticLocalValue(coefficients, x)}));
    const segments = curve.slice(1).map((end, index) => {
        const start = curve[index]!;
        const width = end.x - start.x;
        const control = {x: start.x + width / 2, y: start.y + (derivative.slope * start.x + derivative.constant) * width / 2};
        return {start, end, control, form: 'curved' as const, direction: end.y > start.y ? 'increasing' as const : 'decreasing' as const};
    });
    const bounds = [...curve, ...tangentPoints!];
    const [first, second] = tangentPoints!;
    return <CoordinatePlot scalePoints={bounds} xLabel="Input x" yLabel="Output f(x)"
        segments={segments}
        markedEndpoints={tangentPoints} includeMarkedTicks annotations={({x, y}) =>
            <g aria-label="Tangent through the marked contact">
                <line x1={x(first.x)} y1={y(first.y)} x2={x(second.x)} y2={y(second.y)}
                    stroke="#0f766e" strokeWidth="3" strokeDasharray="6 3" />
                <circle cx={x(at)} cy={y(valueAt)} r="5" fill="#172554" stroke="#fff" />
                {answer && <path d={`M ${x(first.x)} ${y(first.y)} H ${x(second.x)} V ${y(second.y)}`}
                    stroke="#a16207" strokeWidth="2" fill="none" />}
            </g>} />;
}

export function LocalRateGraph({data}: {data: FunctionLocalRateProblem}) {
    const {interval, derivative} = data;
    const points = interval.map((x, index) => ({x, y: derivative.endpoints[index]!}));
    return <CoordinatePlot scalePoints={points} line={points} markedEndpoints={[{x: derivative.zero, y: 0}]}
        includeMarkedTicks xLabel="Elapsed time t" yLabel={`Rate f′(t) (${localRateContext(data).rateUnit})`} />;
}
