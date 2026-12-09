import type {PlaneEquationLociProblem} from '../../../types/plane-equation-locus-problems.ts';
import {isPlaneEquationLoci} from '../../../types/problem-guards/plane-equation-locus.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {planeEquation, PlaneLocusGraph} from './plane-locus-graphics.tsx';

const pair = (p: {x:number;y:number}) => '('+p.x+', '+p.y+')';
export function EquationGraphSolutionSet({data,answer}: {data:PlaneEquationLociProblem;answer:boolean}) {
    const id = 'equation-graph-solution-set';
    validateProblemData(id,data,['equation','candidates','beyondWindow','extent']);
    if (!isPlaneEquationLoci(data)) throw new ViewValidationError(id,'Check the plotted equation, candidate pairs and a solution outside the window.');
    const {equation,candidates,beyondWindow} = data;
    const markers = candidates.map(({point},i) => ({...point,label:String.fromCharCode(65+i)}));
    return <ExerciseCard title="Interpret the graph as a solution set">
        <p>The blue graph represents <strong>{planeEquation(equation)}</strong>. The marked ordered pairs are
            {' '}{markers.map(p => p.label+' = '+pair(p)).join(', ')}.</p>
        <PlaneLocusGraph curves={[equation]} points={markers} extent={data.extent}/>
        <p>Use the graph and substitution to decide which marked pairs solve the equation.
            Explain what being on the graph tells you about a pair and what satisfying the equation tells you about its plotted point.
            Does the edge of this window limit the solution set?</p>
        {answer && <WorkedAnswer>
            {candidates.map((c,i) => <p key={i}><strong>{markers[i]!.label} {pair(c.point)}</strong> gives {c.left} {c.left === c.right ? '=' : '≠'} {c.right}
                {' '}when substituted. This point is {c.left === c.right ? 'on' : 'off'} the graph.</p>)}
            <p>The graph consists of every ordered pair satisfying the equation. Every point on the graph has equal left and right sides;
                every pair with equal sides belongs to the graph.</p>
            <p>The display shows only a window. For example {pair(beyondWindow.point)} also gives {beyondWindow.left} = {beyondWindow.right}
                {' '}and belongs to the same {equation.kind}, beyond the visible axes.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
