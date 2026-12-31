import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {FiniteChoiceProductProblem} from '../../../../types/finite-choice-product.ts';
import {finiteChoiceProduct} from '../../../../types/problem-guards/finite-choice-product.ts';
import {SystematicListAndCountCore} from './view.tsx';

const picnic = finiteChoiceProduct('picnic', [['Apple', 'Pear'], ['Water', 'Tea', 'Milk']]);

function render(data: FiniteChoiceProductProblem, isSolutionView: boolean): string {
    return renderToStaticMarkup(<SystematicListAndCountCore config={{}} payload={{
        problem: {type: 'statistics', data, labels: []},
        viewId: 'systematic-list-and-count',
        targetLabels: [],
        seed: 1,
        isSolutionView
    }} />);
}

describe('SystematicListAndCountCore', () => {
    it('gives both choice groups and asks for each pair and the total in Question Mode', () => {
        const html = render(picnic, false);
        for (const option of picnic.choices.flat()) expect(html).toContain(option);
        expect(html).toContain('Choose 1 fruit and 1 drink');
        expect(html).toContain('Make a list, grid, or tree');
        expect(html).toContain('exactly once');
        expect(html).toContain('How many different snacks');
        expect(html).not.toContain('data-pair=');
        expect(html).not.toContain('data-role="product-cardinality"');
    });

    it('shows each pair once in row and column order along with the total in Solution Mode', () => {
        const html = render(picnic, true);
        const cells = [...html.matchAll(/<td data-pair="([^"]+)"[^>]*>(.*?)<\/td>/g)];
        expect(cells.map(([, pair]) => pair)).toEqual(['0,0', '0,1', '0,2', '1,0', '1,1', '1,2']);
        for (const [[row, column], [, , content]] of picnic.combinations.map((pair, index) => [pair, cells[index]] as const)) {
            expect(content).toContain(picnic.choices[0][row]);
            expect(content).toContain(picnic.choices[1][column]);
        }
        expect(html).toContain('2 × 3 = 6 different snacks.');
    });

    it('retains the context and presents the complete grid with four columns or four rows', () => {
        const outfit = finiteChoiceProduct('outfit', [['Plain shirt', 'Polo shirt'], ['Cap', 'Beanie', 'Visor', 'Sun hat']]);
        const bookmark = finiteChoiceProduct('bookmark', [
            ['Blue paper', 'Gold paper', 'Green paper', 'Pink paper'],
            ['Star sticker', 'Moon sticker']
        ]);
        const outfitSolution = render(outfit, true);
        const bookmarkSolution = render(bookmark, true);
        expect(outfitSolution).toContain('Put together an outfit');
        expect(outfitSolution).toContain('2 × 4 = 8 different outfits.');
        expect(outfitSolution.match(/data-pair=/g)).toHaveLength(8);
        expect(bookmarkSolution).toContain('Design a bookmark');
        expect(bookmarkSolution).toContain('4 × 2 = 8 different bookmarks.');
        expect(bookmarkSolution.match(/data-pair=/g)).toHaveLength(8);
    });

    it('rejects a payload with a repeated pair even if its reported total is right', () => {
        const repeatedPair = {...picnic, combinations: [picnic.combinations[0], ...picnic.combinations.slice(0, -1)]};
        expect(() => render(repeatedPair, true)).toThrow('every pair exactly once');
    });
});
