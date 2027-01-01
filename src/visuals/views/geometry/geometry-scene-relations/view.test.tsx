import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {GeometricSceneFeaturesGenerator} from '../../../../generators/geometry/geometric-scene-features/generator.ts';
import type {GeometricSceneFeaturesProblem} from '../../../../types/geometric-scene-features.ts';
import {GeometrySceneRelationsCore} from './view.tsx';

const generator = new GeometricSceneFeaturesGenerator();
function render(data: GeometricSceneFeaturesProblem, isSolutionView: boolean): string {
    return renderToStaticMarkup(<GeometrySceneRelationsCore payload={{viewId: 'geometry-scene-relations',
        problem: {type: 'shape', data, labels: []}, targetLabels: [], seed: 1, isSolutionView}} />);
}

it.each([
    ['parallel', 'The paths are parallel.', 'same distance apart'],
    ['perpendicular', 'The paths are perpendicular.', 'meet at a right angle'],
    ['intersection', 'The paths intersect at an oblique angle.', 'meet at the marked point']
] as const)('keeps the %s diagram witness and explanation in the solution', (profile, claim, evidence) => {
    const {data} = generator.generate({profile});
    const question = render(data, false);
    expect(question).toContain('paths A and B highlighted');
    expect(question).toContain('cite geometric evidence');
    expect(question).not.toContain(claim);
    expect(question).not.toContain('data-mark="relation-evidence"');
    const answer = render(data, true);
    expect(answer).toContain(claim);
    expect(answer).toContain(evidence);
    expect(answer.match(/data-mark="relation-evidence"/g)).toHaveLength(1);
});

it('marks a right angle along the actual path directions', () => {
    const data = {kind: 'geometric-scene-features', site: 'library', scene: 'street', relation: 'perpendicular',
        first: [[0, -6], [0, 6]], second: [[-6, 0], [6, 0]], crossing: [0, 0]} as const;
    expect(render(data, true)).toContain('d="M270 130L283 130M283 130L283 143"');
});

it('rejects a naming scene in the relation leaf', () => {
    expect(() => render(generator.generate({profile: 'plane'}).data, false)).toThrow('two straight paths');
});
