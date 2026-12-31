import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {buildCubeBuildingPlan} from '../../../../types/problem-guards/cube-building-plan.ts';
import type {CubeBuildingPlanProblem} from '../../../../types/problems.ts';
import {MatchBuildingViewCore} from './view.tsx';

const data = buildCubeBuildingPlan([[0, 2, 1], [1, 2, 0], [1, 3, 0]])!;

const render = (isSolutionView: boolean, seed = 0, problem: CubeBuildingPlanProblem = data): string => renderToStaticMarkup(
    <MatchBuildingViewCore config={{}} payload={{
        problem: {type: 'shape', data: problem, labels: []}, viewId: 'match-building-view',
        targetLabels: [], seed, isSolutionView
    }} />
);

function option(html: string, label: string): string {
    return html.match(new RegExp(`<section data-option="${label}"[^>]*>(.*?)</section>`))?.[1] ?? '';
}

function frontCells(html: string): string[] {
    return [...html.matchAll(/data-cube="(2,\d,\d)"><polygon/g)].map(([, cell]) => cell!).sort();
}

describe('match an oriented plan to a cube building', () => {
    it('shows the ground plan, including zeros and the front orientation, with all candidates neutral', () => {
        const html = render(false);
        expect(html).toContain('Which cube building matches the plan?');
        expect(html).toContain('A zero marks an empty square.');
        expect([...html.matchAll(/data-plan-height="(\d)"/g)].map(([, value]) => Number(value))).toEqual(data.plan.flat());
        expect(html).toContain('data-role="plan-front">↑ Front');
        expect(html.match(/data-role="building-front-edge"/g)).toHaveLength(3);
        expect(html.match(/>Front<\/text>/g)).toHaveLength(3);
        expect(html).not.toContain('data-selected');
        expect(html).not.toContain('data-role="building-match-explanation"');
    });

    it('projects alternatives with the same cube count but different occupied positions or heights', () => {
        const html = render(false);
        const candidates = ['A', 'B', 'C'].map(letter => option(html, letter));
        expect(candidates.map(candidate => candidate.match(/data-cube=/g)?.length)).toEqual([10, 10, 10]);
        expect(frontCells(candidates[0]!)).toEqual(['2,0,0', '2,1,0', '2,1,1', '2,1,2']);
        expect(frontCells(candidates[1]!)).toEqual(['2,1,0', '2,1,1', '2,1,2', '2,2,0']);
        expect(frontCells(candidates[2]!)).toEqual(['2,0,0', '2,0,1', '2,0,2', '2,1,0']);
        expect(candidates[0]).toMatch(/data-face="front" points="30,156 66,156 66,120 30,120"/);
    });

    it('retains the shuffled options and marks only the plan building in Solution Mode', () => {
        const question = render(false, 4);
        const solution = render(true, 4);
        expect(question).not.toContain('data-selected');
        expect(solution).toContain('data-option="C" data-selected="true"');
        expect(solution.match(/data-selected="true"/g)).toHaveLength(1);
        expect(solution).toContain('Building C matches.');
        expect(solution).toContain('heights 1, 3, and 0 from left to right');
        for (const letter of ['A', 'B', 'C']) {
            const geometry = (html: string) => option(html, letter).match(/<svg.*<\/svg>/)?.[0];
            expect(geometry(question)).toBeTruthy();
            expect(geometry(question)).toEqual(geometry(solution));
        }
    });

    it('can place the correct answer at every position', () => {
        const positions = new Set([0, 2, 4].map(seed => render(true, seed).match(/data-option="([ABC])" data-selected/)?.[1]));
        expect(positions).toEqual(new Set(['A', 'B', 'C']));
    });

    it('rejects building alternatives that do not contrast with the canonical plan', () => {
        expect(() => render(false, 0, {...data, alternatives: [data.plan, data.alternatives[1]]}))
            .toThrow('distinct comparable buildings');
    });
});
