import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {measureSolidAssembly, type MixedSolidAssemblyProblem, type SolidAssemblyGeometry} from '../../../types/mixed-solid-assembly.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {MixedSolidAssemblyView} from './mixed-solid-assembly-view.tsx';

const renderProblem = (data: MixedSolidAssemblyProblem, surface: boolean, isSolutionView: boolean) => renderToStaticMarkup(
    <MixedSolidAssemblyView surface={surface} payload={{
        problem: {type: 'shape', data, labels: []}, viewId: 'mixed-solid-assembly',
        targetLabels: [], seed: 1, isSolutionView
    }} />
);
const render = (geometry: SolidAssemblyGeometry, surface: boolean, isSolutionView: boolean) =>
    renderProblem(measureSolidAssembly(geometry), surface, isSolutionView);

it('retains the two capped ends and identifies all four hidden disks in the surface solution', () => {
    const geometry = {shape: 'cylinder-caps', baseHeight: 5, radius: 3} as const;
    expect(render(geometry, true, false)).not.toContain('covered-contact');
    const solution = render(geometry, true, true);
    expect(solution).toContain('covered-contact');
    expect(solution).toContain('four disks');
    expect(solution).toContain('Exposed surface area = 66π cm²');
});

it('uses the vertical cone height for volume and reserves the slant height for surface', () => {
    const geometry = {shape: 'cylinder-cone', baseHeight: 5, radius: 4, topHeight: 3, slant: 5} as const;
    expect(render(geometry, false, false)).not.toContain('solid-volume-result');
    expect(render(geometry, false, true)).toContain('Total volume = 96π cm³');
    expect(render(geometry, true, false)).toContain('Slant height 5 cm');
});

it('rejects missing geometry and measures inconsistent with the assembled solid', () => {
    const data = measureSolidAssembly({shape: 'cylinder-cone', baseHeight: 5, radius: 4, topHeight: 3, slant: 5});
    expect(() => renderProblem({...data, geometry: undefined} as never, true, false)).toThrow(ViewValidationError);
    expect(() => renderProblem({...data, volume: {...data.volume, total: {constant: 1, pi: 1}}}, false, true)).toThrow(ViewValidationError);
});
