import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {fractionRectangleCandidates, rectangleAreaProblem, rectangleLatticeProblem, rectangleTilingProblem} from '../../../generators/fraction/rectangle-area-domain.ts';
import {formatRectangleRational} from './fraction-rectangle-area-helpers.ts';
import {FractionRectangleAreaBody} from './fraction-rectangle-area-view.tsx';
const visible = (markup: string) => markup.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ');
const builders = [
    ['area-execution', rectangleAreaProblem], ['product-construction', rectangleLatticeProblem],
    ['tiling-understanding', rectangleTilingProblem]
] as const;

describe('rectangle relation-specific task projections', () => {
    it.each(builders)('%s preserves each required witness and hides the answer only in Question mode', (task,builder) => {
        // Every native candidate is checked, including single row/column and unreduced products.
        for (const candidate of fractionRectangleCandidates) {
            const data = builder(candidate), total = formatRectangleRational(data.areaSquareUnits);
            const question = renderToStaticMarkup(<FractionRectangleAreaBody data={data} task={task} isSolutionView={false} />);
            const solution = renderToStaticMarkup(<FractionRectangleAreaBody data={data} task={task} isSolutionView />);
            expect(visible(question)).toContain(formatRectangleRational(data.outerRectangle.length));
            expect(visible(question)).toContain(formatRectangleRational(data.outerRectangle.width));
            expect(visible(question)).not.toContain('Side product:');
            expect(visible(question)).not.toContain('Tile count:');
            expect(visible(solution)).toContain(`${total} square units`);
            if (data.kind==='fraction-rectangle-lattice-product') {
                expect(question).toContain('data-blank-lattice="true"');
                expect(question).not.toContain('data-outer-rectangle="true"');
                expect(visible(question)).toContain(`Each lattice step is ${formatRectangleRational(data.lattice.step)} unit.`);
                expect(solution).toContain('data-outer-rectangle="true"');
                expect(visible(solution)).toContain('Completed rectangle and product');
            } else {
                for (const markup of [question,solution]) {
                    const outer=markup.match(/<rect data-outer-rectangle="true"[^>]* width="([^"]+)" height="([^"]+)"/)!;
                    expect(outer).not.toBeNull();
                    const {length,width}=data.outerRectangle;
                    expect(Number(outer[1])/Number(outer[2])).toBeCloseTo(length.numerator*width.denominator/(length.denominator*width.numerator),12);
                }
            }
            if (data.kind==='fraction-rectangle-tiling') {
                const tiles=[...question.matchAll(/<rect data-square-tile="true"[^>]* width="([^"]+)" height="([^"]+)"/g)];
                expect(tiles).toHaveLength(data.tileGrid.tileCount);
                for(const tile of tiles)expect(Number(tile[1])).toBe(Number(tile[2]));
                expect(visible(question)).toContain(`area ${formatRectangleRational(data.tileGrid.squareTile.areaSquareUnits)} square unit`);
                expect(visible(solution)).toContain(`One row: ${data.tileGrid.columns} ×`);
                expect(visible(solution)).toContain(formatRectangleRational(data.tileProof.oneRowAreaSquareUnits));
                expect(visible(solution)).toContain(`${data.tileGrid.tileCount} ×`);
                expect(visible(solution)).toContain('without gaps or overlaps');
            } else {
                expect(question).not.toContain('data-square-tile="true"');
                expect(visible(solution)).not.toContain('Tile count:');
                expect(visible(solution)).toContain('Length × width =');
            }
        }
    });
    it('never fabricates a tiling proof from a product payload', () => {
        const data = rectangleAreaProblem(fractionRectangleCandidates[0]!);
        expect(() => renderToStaticMarkup(<FractionRectangleAreaBody data={data} task="tiling-understanding" isSolutionView />)).toThrow(/complete mathematical proof/);
    });
});
