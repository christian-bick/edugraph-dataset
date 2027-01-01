import {createRoot} from 'react-dom/client';
import {designDirection, type DesignSegment, type GeometricDesignRelationProblem, crossProductTerms} from '../../../../types/geometric-design-relations.ts';
import type {PlaneCoordinatePair} from '../../../../types/geometry-problems.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isGeometricDesignRelationProblem} from '../../../../types/problem-guards/geometric-design-relations.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {GeometricDesignDiagram} from './diagram.tsx';
import {GeometryContextDecisionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'geometry-context-decision';
type Payload = ViewRenderPayload<typeof VIEW_ID>;
const coordinate = ([x, y]: PlaneCoordinatePair) => `(${x}, ${y})`;
const endpoints = ([a, b]: DesignSegment) => coordinate(a) + ' and ' + coordinate(b);

function setting(data: GeometricDesignRelationProblem): string {
    switch (data.task) {
        case 'mirror':
            return `Two bars will be mounted on opposite sides of a wall centerline x = 0. The left endpoints are ${endpoints(data.left)} and the right endpoints are ${endpoints(data.right)}.
                Decide whether the bars mirror one another exactly.`;
        case 'fit':
            return 'A rigid rectangular panel must fill the opening exactly. The installer may turn the panel. Decide whether it fits without gaps or trimming.';
        case 'scale':
            return `The plan should use ${data.centimetersPerMeter} cm for every meter of the actual room. Decide whether both dimensions on the drawing follow this scale.`;
        case 'parallel': case 'perpendicular':
            return `The reference rail passes through ${endpoints(data.reference)} and the new guide through ${endpoints(data.proposed)} on the floor grid.
                Decide whether the guide has the required ${data.task} alignment.`;
    }
}

function decide(data: GeometricDesignRelationProblem): {matches: boolean; proof: string} {
    switch (data.task) {
        case 'mirror': {
            const image = data.left.map(([x, y]): PlaneCoordinatePair => [-x, y]);
            const matches = image.every(([x, y]) => data.right.some(([u, v]) => x === u && y === v));
            return {matches, proof: `Reflection across x = 0 changes (x, y) into (−x, y).
                The left bar would have endpoints ${coordinate(image[0]!)} and ${coordinate(image[1]!)}, which ${matches ? 'match' : 'differ from'} the proposed endpoints.`};
        }
        case 'fit': {
            const opening = [...data.opening].sort((a, b) => a - b);
            const part = [...data.part].sort((a, b) => a - b);
            const matches = opening.every((value, i) => value === part[i]);
            return {matches, proof: `Turning a rectangle preserves both side lengths. The opening needs ${opening.join(' cm and ')} cm.
                The panel has ${part.join(' cm and ')} cm. The ordered lengths ${matches ? 'agree' : 'differ'}.`};
        }
        case 'scale': {
            const required = data.room.map(value => value * data.centimetersPerMeter);
            const matches = required.every((value, i) => value === data.plan[i]);
            return {matches, proof: `Multiplying each room dimension by ${data.centimetersPerMeter} gives required drawing dimensions
                of ${required.join(' cm and ')} cm. The drawing shows ${data.plan.join(' cm and ')} cm, so it ${matches ? 'uses' : 'does not use'} the required scale for both sides.`};
        }
        case 'parallel': case 'perpendicular': {
            const first = designDirection(data.reference);
            const second = designDirection(data.proposed);
            const required: PlaneCoordinatePair = data.task === 'parallel' ? first : [-first[1], first[0]];
            const [a, b] = crossProductTerms(required, second);
            return {matches: a === b, proof: `The reference changes by ${coordinate(first)}. ${data.task === 'perpendicular'
                ? `Turning that direction 90° gives ${coordinate(required)}. ` : ''}
                The guide changes by ${coordinate(second)}. Comparing the direction cross products gives ${a} ${a === b ? '=' : '≠'} ${b},
                so the guide direction ${a === b ? 'has' : 'does not have'} the required alignment.`};
        }
    }
}

export function GeometryContextDecisionCore({payload}: {payload: Payload}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isGeometricDesignRelationProblem(data)) throw new ViewValidationError(VIEW_ID, 'Expected one bounded design with exact geometric measurements.');
    const answer = decide(data);
    return <ExerciseCard title="Decide whether the design works">
        <p>{setting(data)} Explain which geometric property supports your decision.</p>
        <GeometricDesignDiagram data={data} />
        {isSolutionView && <WorkedAnswer>
            <p className="font-semibold" data-role="design-decision">{answer.matches ? 'The design meets the requirement.' : 'The design does not meet the requirement.'}</p>
            <p>{answer.proof}</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(GeometryContextDecisionViewSchema, GeometryContextDecisionCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
