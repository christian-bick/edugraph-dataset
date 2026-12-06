import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {JoinedPrismMeasuresGenerator} from '../../../generators/measurement/joined-prism-measures/generator.ts';
import {VolumeCompositePrismsGenerator} from '../../../generators/measurement/volume-composite-prisms/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {CompositeVolumeDecompositionProblem, JoinedPrismMeasuresProblem} from '../../../types/problems.ts';
import {JoinedPrismSurfaceArea} from './joined-prism-measures-view.tsx';
import {VolumeCompositeDecompositionStoryCore} from './volume-composite-decomposition-story/view.tsx';
import {VolumeCompositeDecompositionCore} from './volume-composite-decomposition/view.tsx';

type Profile = 'cube-volume' | 'prism-volume' | 'cube-surface' | 'prism-surface';
const draw = (profile: Profile) => {
    setSeed(281);
    return new JoinedPrismMeasuresGenerator().generate({profile}).data;
};

function payload<View extends 'volume-composite-decomposition' | 'volume-composite-decomposition-story'>(
    viewId: View, data: CompositeVolumeDecompositionProblem, solved: boolean
): ViewRenderPayload<View> {
    return {viewId, isSolutionView: solved, seed: 1, targetLabels: [], problem: {type: 'measurement', data, labels: []}};
}

function execution(data: CompositeVolumeDecompositionProblem, solved: boolean) {
    return renderToStaticMarkup(<VolumeCompositeDecompositionCore payload={payload('volume-composite-decomposition', data, solved)} />);
}
function story(data: CompositeVolumeDecompositionProblem, solved: boolean) {
    return renderToStaticMarkup(<VolumeCompositeDecompositionStoryCore payload={payload('volume-composite-decomposition-story', data, solved)} />);
}
function surface(data: JoinedPrismMeasuresProblem, solved: boolean, usesStory = false) {
    return renderToStaticMarkup(<JoinedPrismSurfaceArea data={data} isSolutionView={solved} story={usesStory} />);
}

it.each(['cube-volume', 'prism-volume'] as const)('leaves the partition and sum unresolved in the %s question', profile => {
    const data = draw(profile), q = execution(data, false), s = execution(data, true);
    expect(q).toContain('Show how to split the solid');
    expect(q).toContain('data-solid-face="joined-front"');
    expect(q).toContain('data-partitioned="false"');
    expect(q).not.toContain('joined-volume-work');
    if (profile === 'cube-volume') expect(q).toContain('Each marked length is an edge of one cube.');
    expect(s).toContain('data-partitioned="true"');
    expect(s).not.toContain('data-solid-face="joined-front"');
    expect(s).toContain(`${data.componentVolumes.join(' + ')} = ${data.totalVolume} ${data.unit}³`);
});

it.each(['prism-volume', 'prism-surface'] as const)('shows the front triangle and right slant face of the %s solid', profile => {
    const data = draw(profile);
    const question = profile === 'prism-volume' ? execution(data, false) : surface(data, false);
    const solution = profile === 'prism-volume' ? execution(data, true) : surface(data, true);
    const shapePoints = (html: string, face: string) =>
        html.match(new RegExp(`data-solid-face="${face}" points="([^"]+)"`))?.[1]?.split(' ');
    const front = shapePoints(question, 'joined-front'), right = shapePoints(question, 'right-slanted-side');
    expect(front).toHaveLength(3);
    expect(right).toHaveLength(4);
    expect(right?.slice(0, 2)).toEqual(front?.slice(1, 3));
    expect(right?.[3]).not.toBe(right?.[0]);
    expect(shapePoints(solution, 'right-slanted-side')).toEqual(right);
    expect(question).not.toContain('left-slanted-side');
    expect(solution).not.toContain('left-slanted-side');
});

it.each(['cube-volume', 'prism-volume'] as const)('gives a necessary measurement only in the %s story question', profile => {
    const data = draw(profile), q = story(data, false), s = story(data, true);
    const given = data.assembly === 'cubes' ? 'Small edge' : 'Prism depth';
    const measure = data.assembly === 'cubes' ? data.upperEdge : data.depth;
    expect(q).toContain('joined-prism-story');
    expect(q).toContain(`${measure} ${data.unit}`);
    expect(q.match(/<svg[\s\S]*?<\/svg>/)?.[0]).toContain(given);
    expect(s.match(/<svg[\s\S]*?<\/svg>/)?.[0]).not.toContain(given);
});

it('projects the existing rectangular-prism producer without needing its optional legacy equation payload', () => {
    setSeed(26);
    const data = new VolumeCompositePrismsGenerator().generate({calculationModel: 'partition-additivity'}).data;
    const q = story(data, false), s = story(data, true);
    expect(data.calculationEvidence).toBeUndefined();
    expect(q).toContain('data-partitioned="false"');
    expect(s).toContain('data-partitioned="true"');
    expect(q).toContain(`depth from front to back is ${data.parts[0].dimensions.depth} u`);
    expect(q).not.toContain('joined-volume-sum');
    expect(s).toContain(`${data.volumeSum.addendsCubicUnits.join(' + ')} = ${data.volumeSum.totalCubicUnits} u³`);
});

it.each(['cube-surface', 'prism-surface'] as const)('removes two hidden contact surfaces visibly in the %s solution', profile => {
    const data = draw(profile), q = surface(data, false, true), s = surface(data, true, true);
    expect(q).toContain('will coat the outside');
    expect(q).not.toContain('excluded-contact-surface');
    expect(q).not.toContain('joined-exterior-area-sum');
    expect(s.match(/data-role="excluded-contact-surface"/g)).toHaveLength(2);
    expect(s).toContain(`(${data.componentSurfaceAreas[0]} − ${data.contactArea}) + (${data.componentSurfaceAreas[1]} − ${data.contactArea}) = ${data.exteriorSurfaceArea} ${data.unit}²`);
    if (profile === 'cube-surface') {
        expect(s).toContain('Patch on the top of A');
        expect(s).toContain('Bottom face of B');
    } else {
        expect(s).toContain('two triangular ends and three rectangular faces');
        expect(s).toContain('Contact face of A');
        expect(s).toContain('Contact face of B');
    }
});

it('rejects surface-selected and malformed volume payloads in the composite volume leaves', () => {
    expect(() => execution(draw('cube-surface'), false)).toThrow('checked component volumes');
    const data = draw('prism-volume');
    expect(() => story({...data, totalVolume: data.totalVolume + data.contactArea}, true)).toThrow('checked component volumes');
});
