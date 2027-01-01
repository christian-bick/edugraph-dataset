import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {buildLiteralNetFixtures} from '../polyhedral-net-fixtures.ts';
import {SolidFromNetCore} from './view.tsx';

it('withholds the named and depicted solid until solution mode for different families', () => {
    for (const [index, data] of buildLiteralNetFixtures().entries()) {
        const payload = (isSolutionView: boolean) => ({
            viewId: 'solid-from-net', seed: index, problem: {data}, isSolutionView
        }) as ViewRenderPayload<'solid-from-net'>;
        const question = renderToStaticMarkup(<SolidFromNetCore payload={payload(false)} />);
        const solution = renderToStaticMarkup(<SolidFromNetCore payload={payload(true)} />);
        expect(question).toContain('net-planar-diagram');
        expect(question).not.toContain('net-given-solid');
        expect(solution).toContain('net-given-solid');
        expect(solution).toContain('become one shared edge');
    }
});
