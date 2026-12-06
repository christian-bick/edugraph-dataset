import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {PlaneTransformationRelationsGenerator} from '../../../generators/geometry/plane-transformation-relations/generator.ts';
import {PlaneAngleTheoremRelationsGenerator} from '../../../generators/geometry/plane-angle-theorem-relations/generator.ts';
import {PythagoreanProofRelationsGenerator} from '../../../generators/geometry/pythagorean-proof-relations/generator.ts';
import {PythagoreanLengthRelationsGenerator} from '../../../generators/geometry/pythagorean-length-relations/generator.ts';
import {PlaneMotionExercise} from './plane-motion-exercises.tsx';
import {PlaneAngleArgument} from './plane-angle-argument.tsx';
import {PythagoreanProof} from './pythagorean-proof.tsx';
import {PythagoreanLengthExercise} from './pythagorean-length-exercise.tsx';

describe('Grade 8 geometry renderers', () => {
    it('shows a degree guide in both trials and adds the measured conclusion only in solutions', () => {
        const {data} = new PlaneTransformationRelationsGenerator().generate({relation: 'angle', motionKinds: ['rotation']})!;
        const question = renderToStaticMarkup(<PlaneMotionExercise data={data} answer={false} mode="experiment" degreeReference/>);
        const solution = renderToStaticMarkup(<PlaneMotionExercise data={data} answer mode="experiment" degreeReference/>);
        expect(question).toContain('Trial 2');
        expect(question).toContain('45°');
        expect(question).not.toContain('these trials support preservation');
        expect(solution).toContain('these trials support preservation');
    });

    it('exhibits intermediate stages and the nonunit factor for similarity', () => {
        const {data} = new PlaneTransformationRelationsGenerator().generate({relation: 'similarity',
            motionKinds: ['dilation', 'rotation', 'reflection', 'translation']})!;
        const question = renderToStaticMarkup(<PlaneMotionExercise data={data} answer={false} mode="criterion"/>);
        const solution = renderToStaticMarkup(<PlaneMotionExercise data={data} answer mode="criterion"/>);
        expect(question).toContain('Stage 4');
        expect(question).not.toContain('Image AB / original AB');
        expect(solution).toContain('Image AB / original AB');
    });

    it('makes the proof of the triangle angle sum depend on the indicated parallel line', () => {
        const {data} = new PlaneAngleTheoremRelationsGenerator().generate({theorem: 'angle-sum'});
        const question = renderToStaticMarkup(<PlaneAngleArgument data={data} answer={false}/>);
        const solution = renderToStaticMarkup(<PlaneAngleArgument data={data} answer/>);
        expect(question).toContain('parallel to AB');
        expect(question).not.toContain('alternate interior');
        expect(solution).toContain('alternate interior');
    });

    it('explains the converse using side congruence with an auxiliary right triangle', () => {
        const {data} = new PythagoreanProofRelationsGenerator().generate({direction: 'converse'});
        const question = renderToStaticMarkup(<PythagoreanProof data={data} answer={false}/>);
        const solution = renderToStaticMarkup(<PythagoreanProof data={data} answer/>);
        expect(question).not.toContain('SSS congruence');
        expect(solution).toContain('SSS congruence');
    });

    it('derives the floor diagonal before recovering the missing perpendicular leg', () => {
        const {data} = new PythagoreanLengthRelationsGenerator().generate({context: 'space'});
        const question = renderToStaticMarkup(<PythagoreanLengthExercise task="leg" data={data} answer={false} story/>);
        const solution = renderToStaticMarkup(<PythagoreanLengthExercise task="leg" data={data} answer story/>);
        expect(question).not.toContain('Floor diagonal =');
        expect(question).toContain('How tall is the wall?');
        expect(solution).toContain('Floor diagonal =');
        expect(solution).toContain('Use the positive root');
    });
});
