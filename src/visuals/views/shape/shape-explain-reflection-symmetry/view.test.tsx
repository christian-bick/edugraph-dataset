import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {ShapeLineSymmetryGenerator} from '../../../../generators/shape/shape-line-symmetry/generator.ts';
import type {ShapeLineSymmetryProblem} from '../../../../types/problems.ts';
import {ShapeExplainReflectionSymmetryCore} from './view.tsx';

const catalog = new ShapeLineSymmetryGenerator().generate({})!.data;
const cases = [
    {figureKind: 'isosceles-triangle', axisIndex: 0, fixedCount: 1, pair: 'B and C', fixedText: 'A</strong> stays'},
    {figureKind: 'square', axisIndex: 2, fixedCount: 2, pair: 'B and D', fixedText: 'A and C</strong> stay'},
    {figureKind: 'square', axisIndex: 3, fixedCount: 2, pair: 'A and C', fixedText: 'B and D</strong> stay'}
] as const;

function render(data: ShapeLineSymmetryProblem, isSolutionView: boolean) {
    return renderToStaticMarkup(<ShapeExplainReflectionSymmetryCore config={{}} payload={{
        viewId: 'shape-explain-reflection-symmetry', problem: {type: 'shape', data, labels: []},
        seed: 1, targetLabels: [], isSolutionView
    }} />);
}

describe('explain how the whole figure reflects onto itself', () => {
    it.each(cases)('shows unchanged given geometry and reveals only the correct fixed points and pairs for $figureKind $axisIndex',
        ({figureKind, axisIndex, fixedCount, pair, fixedText}) => {
            const data = {...catalog, reflectionWitness: {figureKind, axisIndex}};
            const question = render(data, false), solution = render(data, true);
            expect(question).toContain('Explain in words how reflection across the dashed fold line');
            expect(question.match(/<polygon[^>]+>/)?.[0]).toBe(solution.match(/<polygon[^>]+>/)?.[0]);
            expect(question.match(/<line[^>]+data-role="given-reflection-axis"[^>]*>/)?.[0])
                .toBe(solution.match(/<line[^>]+data-role="given-reflection-axis"[^>]*>/)?.[0]);
            expect(question).not.toContain('data-fixed');
            expect(question).not.toContain('data-role="reflected-pair-guide"');
            expect(solution.match(/data-fixed="true"/g)).toHaveLength(fixedCount);
            expect(solution).toContain('data-role="reflected-pair-guide"');
            expect(solution).toContain(fixedText);
            expect(solution).toContain(`<strong>${pair}</strong> swap places.`);
            expect(solution).toContain('measured at a right angle to it');
            expect(solution).toContain('The reflected outline and the original outline coincide.');
        });

    it('can project the established catalogue by using its fixed-vertex triangle witness', () => {
        expect(render(catalog, true)).toContain('<strong>B and C</strong> swap places.');
    });

    it('rejects a designated axis that lacks a fixed marked vertex', () => {
        expect(() => render({...catalog, reflectionWitness: {figureKind: 'rectangle', axisIndex: 0}}, false))
            .toThrow('The marked axis must have fixed vertices and reflected vertex pairs.');
    });
});
