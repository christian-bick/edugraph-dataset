import {isTrigonometricModel, type TrigonometricModelEquationProblem, type TrigModelRoot} from '../../../types/trigonometric-model-problems.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {CalculatorWorksheet} from './calculator-worksheet.tsx';

type Props = {data: TrigonometricModelEquationProblem; answer: boolean};
const functions = {sine: ['sin', 'arcsin'], cosine: ['cos', 'arccos'], tangent: ['tan', 'arctan']} as const;
function model(data: TrigonometricModelEquationProblem) {
    if (!isTrigonometricModel(data)) throw new ViewValidationError('trigonometric-model', 'Expected exact inverse branches and complete contextual solutions.');
    const [fn, inverse] = functions[data.family], cycle = data.family === 'tangent' ? 'π' : '2π';
    const parameter = data.ratio.join('/'), alpha = inverse + '(' + parameter + ')';
    const event = data.family === 'tangent' ? 'the intersection is ' + data.target + ' m along the rail from its origin'
        : data.family === 'sine' ? 'the buoy is ' + data.target + ' m above the reference level' : 'the lamp is ' + data.target + ' m above the ground';
    return {fn, inverse, cycle, parameter, alpha, event};
}
function ModelGiven({data}: Pick<Props, 'data'>) {
    const {fn, cycle} = model(data);
    const intro = data.family === 'sine' ? 'The height of a buoy above a reference level is modeled in meters'
        : data.family === 'cosine' ? 'The height of a lamp on a turning wheel is modeled in meters'
            : 'A rotating line intersects a straight measuring rail. Its signed position along the rail is modeled in meters';
    return <><p>{intro} by F(t) = {data.baseline ? data.baseline + ' + ' : ''}{data.amplitude} {fn}({cycle}t/{data.period}).
        Time t is in seconds and the model angle is in radians.</p>
        <p>The observation runs from t = 0 to t = {data.interval[1]} s, including both endpoints. The recorded level of interest is F(t) = {data.target} m.</p></>;
}
function exactTime(data: TrigonometricModelEquationProblem, root: TrigModelRoot, alpha: string) {
    const {piMultiple, sign} = root, cycle = data.family === 'tangent' ? 'π' : '2π';
    const sum = piMultiple === 0 ? alpha : (piMultiple === 1 ? '' : piMultiple) + 'π' + (sign === 1 ? ' + ' : ' − ') + alpha;
    return data.period + '(' + sum + ')/(' + cycle + ')';
}
export function TrigonometricEquationSolvingTask({data, answer}: Props) {
    const {fn, cycle, parameter, alpha} = model(data);
    return <ExerciseCard title="Solve the trigonometric model"><ModelGiven data={data}/>
        <p>Use an inverse function to find every time in the observation interval when the recorded level occurs. Give exact answers in seconds.</p>
        {answer && <WorkedAnswer><p>Set θ = {cycle}t/{data.period}. Isolating the trigonometric function gives {fn}(θ) = {parameter}. Write α = {alpha}, so 0 &lt; α &lt; π/2.</p>
            <p>{data.family === 'sine' ? 'The two angle families are θ = α + 2πn and θ = π − α + 2πn.'
                : data.family === 'cosine' ? 'The two angle families are θ = α + 2πn and θ = 2π − α + 2πn.' : 'The angle family is θ = α + πn.'}
                {' '}Here n is any integer. The two complete periods in the observation retain n = 0 and n = 1.</p>
            <p>Using t = {data.period}θ/({cycle}), the complete set of times is {'{'}{data.roots.map(r => exactTime(data, r, 'α')).join(', ')}{'}'} seconds.</p>
        </WorkedAnswer>}</ExerciseCard>;
}
export function TrigonometricCalculatorTask({data, answer}: Props) {
    const {alpha} = model(data), selected = data.roots[data.evaluatedIndex]!;
    return <CalculatorWorksheet given={<><ModelGiven data={data}/><p>One exact event time is t = {exactTime(data, selected, alpha)} seconds.</p></>}
        evidence={data.calculator} unit="seconds" quantity="event time" answer={answer}/>;
}
export function TrigonometricSolutionInterpretationTask({data, answer}: Props) {
    const {event} = model(data), time = (r: TrigModelRoot) => r.time.toFixed(2);
    return <ExerciseCard title="Interpret the event times"><ModelGiven data={data}/>
        <p>The periodic equation gives these candidate times, rounded to hundredths of a second: {[data.outside[0], ...data.roots, data.outside[1]].map(time).join(', ')}.</p>
        <p>Which times describe observed events? Explain their meaning with units and why you discard the other candidates.</p>
        {answer && <WorkedAnswer><p>At approximately {data.roots.map(time).join(', ')} seconds after observation begins, {event}. Each time is in [0, {data.interval[1]}].</p>
            <p>The value {time(data.outside[0])} s is before the observation starts. The value {time(data.outside[1])} s is after it ends. Both solve the periodic equation outside the observation interval.</p></WorkedAnswer>}</ExerciseCard>;
}
