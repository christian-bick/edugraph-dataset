import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import generator from '../../../../generators/geometry/euclidean-construction-relations/generator.ts';
import {construct} from '../../../../generators/geometry/euclidean-construction-relations/constructions.ts';
import {setSeed} from '../../../../lib/random.ts';
import type {ConstructionKind} from '../../../../types/euclidean-construction-problems.ts';
import {EuclideanConstructionDrawingTask} from './view.tsx';

it.each(['segment-midpoint', 'inscribed-square'] as const)('shows the size of the given figure for folded %s', result => {
    for (const radius of [3, 4.5]) {
        const data = construct(result, 'fold', radius, false, [12 / 13, -5 / 13], [3 / 5, 4 / 5]);
        const question = renderToStaticMarkup(<EuclideanConstructionDrawingTask data={data} medium="paper" answer={false}/>);
        const solution = renderToStaticMarkup(<EuclideanConstructionDrawingTask data={data} medium="paper" answer/>);
        const given = result === 'segment-midpoint' ? `Segment AB is ${2 * radius} units long.` : `radius OA = ${radius} units.`;
        const conclusion = result === 'segment-midpoint' ? `Each half is ${radius} units long.` : `each ${2 * radius} units long.`;
        expect(question).toContain(given);
        expect(question).not.toContain(conclusion);
        expect(solution).toContain(conclusion);
    }
});

const kinds: readonly ConstructionKind[] = [
    'copy-segment',
    'copy-angle',
    'perpendicular',
    'parallel',
    'perpendicular-bisector',
    'segment-midpoint',
    'angle-bisector',
    'inscribed-triangle',
    'inscribed-square',
    'inscribed-hexagon'
];
it.each(kinds)('preserves the givens in both modes and exposes the construction trace for %s', result => {
    for (const medium of ['instruments', 'software', 'paper'] as const) {
        setSeed(84);
        const method = medium === 'paper' ? 'fold' : 'straightedge-compass';
        const {data} = generator.generate({result, method});
        const question = renderToStaticMarkup(
            <EuclideanConstructionDrawingTask data={data} medium={medium} answer={false} />
        );
        const solved = renderToStaticMarkup(<EuclideanConstructionDrawingTask data={data} medium={medium} answer />);
        for (const html of [question, solved]) {
            expect(html).toContain('<svg');
            expect(html).not.toMatch(/NaN|undefined/);
            for (const point of data.givenPoints) expect(html).toContain('>' + point + '</text>');
        }
        expect(question).not.toContain('Worked answer');
        expect(solved).toContain('Worked answer');
        if (medium === 'paper') {
            expect(question).toContain('folding paper');
            expect(solved).toContain('Fold sequence');
            expect(solved).toContain('For crease');
            expect(solved).toContain('stroke-dasharray="7 4"');
        } else {
            expect(solved).toContain('stroke-dasharray="4 3"');
            expect(solved).toContain(medium === 'software' ? 'Construction history' : 'Set the compass opening');
        }
        for (const point of data.resultPoints.filter(p => !data.givenPoints.includes(p))) {
            expect(question).not.toContain('>' + point + '</text>');
            expect(solved).toContain('>' + point + '</text>');
        }
    }
});
it('rejects a tool medium that cannot execute the recorded construction', () => {
    const data = generator.generate({result: 'parallel', method: 'fold'}).data;
    expect(() => renderToStaticMarkup(<EuclideanConstructionDrawingTask data={data} medium="software" answer />)).toThrow(
        'compatible construction'
    );
});

it.each(['incircle', 'circumcircle', 'exterior-tangent'] as const)(
    'shows the given geometry and only reveals the %s construction in the solution',
    result => {
        const {data} = generator.generate({result, method: 'straightedge-compass'});
        for (const medium of ['instruments', 'software'] as const) {
            const question = renderToStaticMarkup(
                <EuclideanConstructionDrawingTask data={data} medium={medium} answer={false} />
            );
            const solution = renderToStaticMarkup(<EuclideanConstructionDrawingTask data={data} medium={medium} answer />);
            for (const html of [question, solution]) {
                expect(html).not.toMatch(/NaN|undefined/);
                for (const id of data.givenPoints) expect(html).toContain('>' + id + '</text>');
            }
            for (const id of data.resultPoints) {
                expect(question).not.toContain('>' + id + '</text>');
                expect(solution).toContain('>' + id + '</text>');
            }
            expect(solution).toContain(medium === 'software' ? 'Construction history' : 'Construction steps');
            expect(solution).toContain(
                result === 'incircle'
                    ? 'perpendicular radius IH'
                    : result === 'circumcircle'
                      ? 'perpendicular bisector of BC'
                      : 'other intersection U'
            );
            expect(solution).toContain('stroke="#1d4ed8"');
            expect(question).not.toContain('stroke="#1d4ed8"');
        }
    }
);
