import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {LaserDistanceObservationProblem} from '../../../../types/problems.ts';
import {MeasureLaserReadingCore} from './view.tsx';

const rear = {
    kind: 'laser-distance-observation', referencePoint: 'rear', bodyLengthMm: 120, lensToTargetMm: 7278,
    reading: {unit: 'm', millimetres: 7400, decimalPlaces: 2}
} as const satisfies LaserDistanceObservationProblem;
const front = {
    kind: 'laser-distance-observation', referencePoint: 'front', bodyLengthMm: 120, lensToTargetMm: 6120,
    reading: {unit: 'm', millimetres: 6120, decimalPlaces: 3}
} as const satisfies LaserDistanceObservationProblem;

function render(data: LaserDistanceObservationProblem, isSolutionView: boolean): string {
    return renderToStaticMarkup(<MeasureLaserReadingCore payload={{
        problem: {type: 'measurement', data, labels: []},
        targetLabels: [],
        viewId: 'measure-laser-reading',
        seed: 1,
        isSolutionView
    }} />);
}

describe('MeasureLaserReadingCore', () => {
    it('keeps the beam at the lens while measuring from the rear reference', () => {
        const html = render(rear, false);
        expect(html).toContain('Rear reference');
        expect(html).toContain('data-role="laser-beam" data-laser-start="front"');
        expect(html).toContain('data-role="measurement-span" data-reference="rear"');
        expect(html).toContain('data-role="laser-readout">7.40 m');
        expect(html).not.toContain('data-role="recorded-distance"');
        expect(html).toContain('Keep every decimal place.');
    });

    it('clearly records every displayed place for both reference settings', () => {
        const rearSolution = render(rear, true);
        const frontSolution = render(front, true);
        expect(rearSolution).toContain('7.40 m from the rear edge to the wall.');
        expect(rearSolution).toContain('nearest 0.01 m');
        expect(frontSolution).toContain('data-role="measurement-span" data-reference="front"');
        expect(frontSolution).toContain('6.120 m from the front lens to the wall.');
        expect(frontSolution).toContain('nearest 0.001 m');
    });

    it('rejects a reading from the wrong reference', () => {
        expect(() => render({...rear, referencePoint: 'front'}, false)).toThrow('reference edge and display precision');
    });
});
