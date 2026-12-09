import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {PlanarLinearInequalitiesGenerator} from '../../../../generators/algebra/planar-linear-inequalities/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import type {PlanarInequalityProblem} from '../../../../types/problems.ts';
import {InequalitySolutionRegionGraphCore} from './view.tsx';

const generator = new PlanarLinearInequalitiesGenerator();
function render(data: PlanarInequalityProblem, isSolutionView: boolean) {
    return renderToStaticMarkup(<InequalitySolutionRegionGraphCore payload={{viewId: 'inequality-solution-region-graph',
        isSolutionView, seed: 1, targetLabels: [], problem: {type: 'arithmetic', data, labels: []}}}/>);
}

describe('inequality solution region graph', () => {
    it.each(['single', 'system'] as const)('renders the complete %s producer output in both modes', profile => {
        const kinds = new Set<string>();
        for (let seed = 0; seed < 32; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile});
            const question = render(data, false), answer = render(data, true);
            kinds.add(data.region.kind);
            expect(question).toContain('Cartesian coordinate plane');
            expect(question).not.toContain('data-boundary=');
            expect(question).not.toContain('solution-shading');
            expect(question).not.toContain('At (');
            expect(answer.match(/data-boundary=/g)).toHaveLength(data.constraints.length);
            expect(answer.match(/stroke-dasharray=/g) ?? []).toHaveLength(data.constraints.filter(l => ['<', '>'].includes(l.relation)).length);
            expect(answer.match(/excluded-corner/g) ?? []).toHaveLength(data.corners.filter(c => !c.included).length);
            expect(answer.includes('solution-shading')).toBe(data.region.kind !== 'empty');
            expect(answer.includes('Empty intersection.')).toBe(data.region.kind === 'empty');
            expect(answer.includes('beyond this window')).toBe(data.region.kind === 'unbounded');
            for (const line of data.constraints) expect(answer).toContain(`At (${line.testPoint.x}, ${line.testPoint.y})`);
        }
        expect(kinds.size).toBe(profile === 'single' ? 1 : 3);
    });

    it('rejects a wrong test-point evaluation, invalid endpoint or invalid recession direction', () => {
        const {data} = generator.generate({profile: 'single'});
        const line = data.constraints[0];
        expect(() => render({...data, constraints: [{...line, testValue: line.testValue + 1}]}, true)).toThrow('graph evidence');
        expect(() => render({...data, constraints: [{...line, endpoints: [] as never}]}, false)).toThrow('graph evidence');
        expect(() => render({...data, region: {kind: 'unbounded', witness: line.testPoint, direction: {x: 0, y: 0}}}, true)).toThrow('graph evidence');
    });
});
