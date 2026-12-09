import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {Polynomial} from '../polynomial-operation-display.tsx';
import {scalar} from '../quadratic-display.tsx';
import {QuadraticFormInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'quadratic-form-interpretation'>;
const View = withConfig(QuadraticFormInterpretationViewSchema, ({payload}: {payload: Payload}) => {
    const {task, a, b, c, square, negativeRoot, landingTime, pairedTimes: [first, second]} = payload.problem.data;
    const evaluate = (x: number) => a * x ** 2 + b * x + c;
    return <ExerciseCard title={task === 'zeros' ? 'Interpret the zeros of a height model' : 'Interpret a quadratic maximum'}>
        <p>A launched ball’s height h in meters is modeled by h(t) = <Polynomial values={[c, b, a]} symbol="t" />,
            from launch (t = 0 seconds) until it lands.</p>
        <p>{task === 'zeros'
            ? 'Factor the rule to find its zeros. Decide which zero is physically possible and state what it means.'
            : `Complete the square to find when the ball is highest and how high it goes. Explain the heights at t = ${first} and t = ${second} seconds.`}</p>
        {payload.isSolutionView && <WorkedAnswer>
            {task === 'zeros' ? <>
                <p>h(t) = {a}(t + {-negativeRoot})(t − {landingTime}). The zeros are t = {negativeRoot} and t = {landingTime}.</p>
                <p>Negative elapsed time is outside the physical model. The ball lands after {landingTime} seconds, at height zero.</p>
            </> : <>
                <p>h(t) = {a}[<Polynomial values={[0, b / a, 1]} symbol="t"/>] + {c}
                    {' '}= {a}[(t − {scalar(square.h)})² − {scalar(square.addedSquare)}] + {c}
                    {' '}= {a}(t − {scalar(square.h)})² + {scalar(square.k)}.</p>
                <p>Since the squared term has negative coefficient, the highest point is {scalar(square.k)} meters,
                    reached {scalar(square.h)} seconds after launch.</p>
                <p>The inputs {first} and {second} are equally far from {scalar(square.h)} on the time axis.
                    They give the same squared term and the same height, {evaluate(first)} meters.</p>
            </>}
        </WorkedAnswer>}
    </ExerciseCard>;
});
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
