import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {GeometricSceneFeaturesGenerator} from '../../../../generators/geometry/geometric-scene-features/generator.ts';
import type {GeometricSceneFeaturesProblem} from '../../../../types/geometric-scene-features.ts';
import {GeometrySceneNamingCore} from './view.tsx';

const generator = new GeometricSceneFeaturesGenerator();
function render(data: GeometricSceneFeaturesProblem, isSolutionView: boolean): string {
    return renderToStaticMarkup(<GeometrySceneNamingCore payload={{viewId: 'geometry-scene-naming',
        problem: {type: 'shape', data, labels: []}, targetLabels: [], seed: 1, isSolutionView}} />);
}

it.each([
    ['point', 'Point', 'exact location'], ['line', 'Line', 'indefinitely in both directions'],
    ['line-segment', 'Line segment', 'two fixed endpoints'], ['angle', 'Angle', 'opening between their directions'],
    ['plane', 'Plane', 'flat surface continues'], ['prism', 'Rectangular prism', 'parallel rectangular bases'],
    ['cylinder', 'Cylinder', 'parallel circular bases']
] as const)('shows a real-world mark for %s and keeps its geometric name and evidence in the solution', (profile, name, evidence) => {
    const {data} = generator.generate({profile});
    const question = render(data, false);
    expect(question).toContain('role="img"');
    expect(question.match(/data-mark="focus"/g)).toHaveLength(1);
    expect(question).not.toContain('data-role="feature-answer"');
    expect(question).not.toContain('>' + name + '</h2>');
    const answer = render(data, true);
    expect(answer).toContain('>' + name + '</h2>');
    expect(answer).toContain(evidence);
});

it('rejects a relation scene in the naming leaf', () => {
    expect(() => render(generator.generate({profile: 'parallel'}).data, false)).toThrow('one marked feature');
});
