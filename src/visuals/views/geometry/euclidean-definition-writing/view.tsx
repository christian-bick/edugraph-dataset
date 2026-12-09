import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {GeometryPrimitivesProblem} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {PRIMITIVE_VIEW_DESCRIPTORS} from '../primitive-contract.ts';
import {EuclideanDefinitionWritingViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'euclidean-definition-writing';

function definitionTask({primitiveKind, definition: d}: GeometryPrimitivesProblem) {
    const primitive = PRIMITIVE_VIEW_DESCRIPTORS[primitiveKind];
    if (!primitive) throw new ViewValidationError(id, 'Unknown Euclidean primitive.');
    if (!d) return {title: 'Describe ' + primitive.indefiniteName,
        prompt: 'Describe ' + primitive.indefiniteName + ' in your own words.',
        solution: (primitiveKind === 'point' || primitiveKind === 'line' ? 'This is an undefined notion in Euclidean geometry. ' : '') + primitive.definition};
    switch (d.kind) {
        case 'angle': return {title: 'Define an angle',
            prompt: `Use rays ${d.vertex}${d.first} and ${d.vertex}${d.second} to define an angle in words. How does an arc of radius ${d.radius} centered at ${d.vertex} measure the turn?`,
            solution: `An angle is formed by two rays with a common endpoint. The vertex is ${d.vertex} and the rays are its sides. On the circle of radius ${d.radius}, let s be the length of the arc swept from one ray to the other. The turn measures s/${d.radius} radians.`};
        case 'circle': return {title: 'Define a circle',
            prompt: `Define the circle in a plane with center ${d.center} and radius ${d.radius} units. How can you tell whether a point ${d.point} belongs to the circle or to its interior?`,
            solution: `A circle is the set of all points in a plane at one fixed positive distance from its center. Point ${d.point} lies on this circumference exactly when ${d.center}${d.point} = ${d.radius}. A smaller distance places it inside. The disk includes the circumference and the interior.`};
        case 'perpendicular': return {title: 'Define perpendicular lines',
            prompt: `Use lines ${d.first} and ${d.second} and a point ${d.intersection} to define perpendicular lines. Describe their intersection and adjacent angles.`,
            solution: `Two lines are perpendicular when they intersect and form equal adjacent angles. At their intersection ${d.intersection}, adjacent angles made by ${d.first} and ${d.second} form a straight angle. Each is therefore a right angle of 90°.`};
        case 'parallel': return {title: 'Define parallel lines',
            prompt: `Define what makes two lines ${d.first} and ${d.second} parallel in a plane ${d.plane}. Explain why skew lines fail your definition.`,
            solution: `Parallel lines are distinct lines in the same plane with no common point. Both ${d.first} and ${d.second} must lie in ${d.plane} and never intersect. Skew lines lie in no common plane.`};
        case 'segment': return {title: 'Define a line segment',
            prompt: `Use distinct points ${d.first} and ${d.second} on a line to define their segment. Which points ${d.point} belong to it, and how does it differ from a ray?`,
            solution: `The segment consists of both endpoints ${d.first} and ${d.second} and every point between them on the line. Equivalently, ${d.first}${d.point} + ${d.point}${d.second} = ${d.first}${d.second}. A ray extends indefinitely in one direction from its single endpoint.`};
    }
}

export function EuclideanDefinitionWritingTask({data, answer}: {data: GeometryPrimitivesProblem; answer: boolean}) {
    validateProblemData(id, data, ['primitiveKind']);
    const task = definitionTask(data);
    if (!task) throw new ViewValidationError(id, 'Unknown defining relationship.');
    return <ExerciseCard title={task.title}><p>{task.prompt}</p>
        {answer && <WorkedAnswer>{task.solution}</WorkedAnswer>}</ExerciseCard>;
}
const View = withConfig(EuclideanDefinitionWritingViewSchema, ({payload}: {payload: ViewRenderPayload<typeof id>}) =>
    <EuclideanDefinitionWritingTask data={payload.problem.data} answer={payload.isSolutionView}/>);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
