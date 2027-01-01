import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {linePositionWitness, type PlaneLinePositionProof} from '../../../../types/plane-line-position-proof.ts';
import type {PlaneAngleTheoremProblem} from '../../../../types/problems.ts';
import {LinePositionArgumentCore} from './view.tsx';

function render(proof: PlaneLinePositionProof, isSolutionView: boolean): string {
    const data: PlaneAngleTheoremProblem = {kind: 'plane-angle-theorem-relations',
        theorem: proof.kind === 'parallel' ? 'parallel-transversal' : 'perpendicular-lines',
        triangle: linePositionWitness(proof), dilation: 1, transversalAngles: proof.kind === 'parallel' ? proof.pair : 'corresponding',
        linePosition: proof};
    return renderToStaticMarkup(<LinePositionArgumentCore payload={{viewId: 'line-position-argument',
        problem: {type: 'shape', data, labels: []}, targetLabels: [], seed: 1, isSolutionView}} />);
}

it.each([
    ['corresponding', 'β = 45°', 'corresponding'],
    ['alternate', 'β = 45°', 'alternate interior'],
    ['same-side', 'β = 135°', 'same-side interior']
] as const)('derives parallelism from the %s angle relationship', (pair, given, theorem) => {
    const data = {kind: 'parallel', pair, acute: 45, height: 2, lean: 1} as const;
    const question = render(data, false);
    expect(question).toContain(given);
    expect(question).not.toContain('data-role="position-conclusion-mark"');
    const answer = render(data, true);
    expect(answer).toContain('converse of the ' + theorem + ' angle theorem');
    expect(answer).toContain('r and s are parallel');
    expect(answer).toContain('data-role="position-conclusion-mark"');
});

it('infers perpendicularity after showing the equal linear pair', () => {
    const proof = {kind: 'perpendicular', tilt: 30} as const;
    expect(render(proof, false)).toContain('α = β');
    expect(render(proof, false)).not.toContain('data-role="position-conclusion-mark"');
    const answer = render(proof, true);
    expect(answer).toContain('α + β = 180°');
    expect(answer).toContain('each measures 90°');
    expect(answer).toContain('r and s are perpendicular');
});
