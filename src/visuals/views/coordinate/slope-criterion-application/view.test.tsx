import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import generator from '../../../../generators/coordinate/coordinate-line-relations/generator.ts';
import {EuclideanTheoremProofCore} from '../../geometry/euclidean-theorem-proof/view.tsx';
import {SlopeApplication} from './view.tsx';
it.each(['parallel', 'perpendicular'] as const)('uses the single source across both %s tasks', relation => {
    const data = generator.generate({relation}).data;
    const proof = (answer: boolean) =>
        renderToStaticMarkup(
            <EuclideanTheoremProofCore
                payload={{
                    viewId: 'euclidean-theorem-proof',
                    isSolutionView: answer,
                    seed: 1,
                    targetLabels: [],
                    problem: {type: 'shape', data, labels: []}
                }}
            />
        );
    const question = renderToStaticMarkup(<SlopeApplication data={data} answer={false} />);
    const solved = renderToStaticMarkup(<SlopeApplication data={data} answer />);
    expect(question).toContain('Find an equation');
    expect(question).not.toContain('Worked answer');
    expect(solved).toContain('Substituting P');
    expect(solved).toContain(data.candidateFits ? 'It is zero' : 'It is nonzero');
    expect(proof(false)).toContain('both directions');
    expect(proof(false)).not.toContain('Worked answer');
    const general = proof(true);
    expect(general).toContain(relation === 'parallel' ? 'ad = bc' : 'ac + bd = 0');
    expect(general).toContain('vertical');
    expect(general).toContain('horizontal');
});
