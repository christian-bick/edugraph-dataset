import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {CircleSimilarityRelationsGenerator} from '../../../generators/geometry/circle-similarity-relations/generator.ts';
import {CircleTheoremRelationsGenerator} from '../../../generators/geometry/circle-theorem-relations/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {EuclideanTheoremProofProblem} from '../../../types/problems.ts';
import {CircleRelationshipDescription} from './circle-theorem-tasks.tsx';
import {EuclideanTheoremProofCore} from './euclidean-theorem-proof/view.tsx';

const proof = (data: EuclideanTheoremProofProblem, answer: boolean) => renderToStaticMarkup(<EuclideanTheoremProofCore payload={{
    problem: {data, labels: [], type: 'shape'}, viewId: 'euclidean-theorem-proof', seed: 1, targetLabels: [], isSolutionView: answer}}/>);
it('proves both inclusion and surjectivity for arbitrary positive radii', () => {
    const {data} = new CircleSimilarityRelationsGenerator().generate();
    expect(proof(data,false)).toContain('positive radius');
    expect(proof(data,false)).not.toContain('Worked answer');
    expect(proof(data,true)).toContain('Q + (s/r)(X − P)');
    expect(proof(data,true)).toContain('P + (r/s)(Y − Q)');
    expect(proof(data,true)).toContain('Every point on the second circle is reached');
});
it.each(['chord-radius','central-inscribed','circumscribed','diameter-angle','radius-tangent','cyclic-quadrilateral'] as const)('renders both circle tasks for every %s carrier', relation => {
    const gen = new CircleTheoremRelationsGenerator();
    for (let seed = 0; seed < 8; seed++) {
        setSeed(seed);
        const {data} = gen.generate({relation});
        const question = renderToStaticMarkup(<CircleRelationshipDescription data={data} answer={false}/>);
        const solution = renderToStaticMarkup(<CircleRelationshipDescription data={data} answer/>);
        expect(question).not.toContain('Worked answer');
        expect(question).toContain('<svg');
        expect(solution).toContain(relation === 'central-inscribed' ? data.arc.kind === 'major' ? 'reflex' : 'minor' : relation === 'circumscribed'
            ? '180° − 2∠ACB' : relation === 'chord-radius' ? 'AM = MB' : relation === 'diameter-angle' ? '90°'
                : relation === 'radius-tangent' ? 'OA ending there' : 'opposite pair');
        expect(proof(data,false)).toContain('both pairs');
        expect(proof(data,true)).toContain('arc ADC');
        expect(proof(data,true)).toContain('arc BAD');
    }
});
