import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {FractionReferenceQuantitiesProblem} from '../../../types/fraction-reference-quantities.ts';
import {fractionReferenceQuantity} from '../../../types/problem-guards/fraction-reference-quantities.ts';
import {FractionsReferenceExplanationCore} from './fractions-reference-explanation/view.tsx';
import {FractionsRelativeShareCore} from './fractions-relative-share/view.tsx';

const kind = 'fraction-reference-quantities';
const comparison = {kind, profile: 'compare-whole-sizes', numerator: 2, denominator: 4,
    quantities: [fractionReferenceQuantity(2, 4, 3), fractionReferenceQuantity(2, 4, 4)]
} as const satisfies FractionReferenceQuantitiesProblem;
const across = {kind, profile: 'across-wholes', numerator: 7, denominator: 4,
    quantities: [fractionReferenceQuantity(7, 4, 6)]
} as const satisfies FractionReferenceQuantitiesProblem;
const collections = {kind, profile: 'compare-collections', numerator: 2, denominator: 4, scaleFactor: 2,
    quantities: [fractionReferenceQuantity(2, 4, 2), fractionReferenceQuantity(2, 4, 4)]
} as const satisfies FractionReferenceQuantitiesProblem;

function payload(data: FractionReferenceQuantitiesProblem, isSolutionView: boolean) {
    return {problem: {type: 'fraction' as const, data, labels: []}, targetLabels: [], seed: 1, isSolutionView};
}

function strips(data: FractionReferenceQuantitiesProblem, isSolutionView: boolean): string {
    return renderToStaticMarkup(<FractionsReferenceExplanationCore payload={{
        ...payload(data, isSolutionView), viewId: 'fractions-reference-explanation'
    }} />);
}

function counters(data: FractionReferenceQuantitiesProblem, isSolutionView: boolean): string {
    return renderToStaticMarkup(<FractionsRelativeShareCore payload={{
        ...payload(data, isSolutionView), viewId: 'fractions-relative-share'
    }} />);
}

describe('reference whole fractions', () => {
    it('shows a single whole and withholds the example until Solution Mode', () => {
        const one = {...comparison, profile: 'one-whole', quantities: [comparison.quantities[0]]} as const;
        const question = strips(one, false);
        const solution = strips(one, true);
        expect(question).toContain('Paper strip · 12 cm');
        expect(question.match(/data-part=""/g)).toHaveLength(4);
        expect(question).not.toContain('data-selected=');
        expect(solution.match(/data-selected="true"/g)).toHaveLength(2);
        expect(solution).toContain('The denominator, 4, counts the equal pieces in one strip.');
        expect(solution).toContain('The selected pieces measure 6 cm.');
    });

    it('preserves both reference lengths on a single scale and explains different amounts', () => {
        const question = strips(comparison, false);
        const solution = strips(comparison, true);
        expect(question).toContain('data-whole-size="12"');
        expect(question).toContain('data-whole-size="16"');
        expect(question).toContain('width:75%');
        expect(question).toContain('width:100%');
        expect(question).not.toContain('data-role="selected-length-comparison"');
        expect(solution.match(/data-selected="true"/g)).toHaveLength(4);
        expect(solution).toContain('6 cm on strip A');
        expect(solution).toContain('8 cm on strip B');
    });

    it('draws seven selected quarters across two separately bounded equal wholes', () => {
        const question = strips(across, false);
        const solution = strips(across, true);
        expect(question.match(/data-whole-size="24"/g)).toHaveLength(2);
        expect(question).toContain('How many complete strips would you take?');
        expect(question).not.toContain('data-selected=');
        expect(solution.match(/data-selected="true"/g)).toHaveLength(7);
        expect(solution).toContain('all 4 pieces of one full strip');
        expect(solution).toContain('3 more from the next equal strip.');
    });
});

describe('collection shares', () => {
    it('shows each concrete selected count in its own total and leaves equality open in Question Mode', () => {
        const question = counters(collections, false);
        const panels = [...question.matchAll(/data-role="counter-collection">(.*?)<\/section>/g)];
        expect(panels).toHaveLength(2);
        expect(panels.map(([, html]) => html.match(/data-role="equal-group"/g)?.length)).toEqual([4, 4]);
        expect(panels.map(([, html]) => html.match(/data-counter/g)?.length)).toEqual([8, 16]);
        expect(panels.map(([, html]) => html.match(/data-selected="true"/g)?.length)).toEqual([4, 8]);
        expect(question).not.toContain('data-role="equal-shares"');
        expect(question).toContain('Is the same share selected in both collections?');
    });

    it('shows both fractions and explains the scale factor while retaining both diagrams', () => {
        const solution = counters(collections, true);
        expect(solution.match(/data-counter/g)).toHaveLength(24);
        expect(solution).toContain('data-role="equal-shares"');
        expect(solution).toContain('Collection A has 4 selected out of 8.');
        expect(solution).toContain('8 selected out of 16.');
        expect(solution).toContain('2 times as many counters in each group.');
        expect(solution).toContain('Both the selected count');
    });

    it('rejects a payload from the other projection', () => {
        expect(() => counters(comparison, false)).toThrow('Expected two scaled collections');
        expect(() => strips(collections, false)).toThrow('Expected one or more equal-part paper strips');
    });
});
