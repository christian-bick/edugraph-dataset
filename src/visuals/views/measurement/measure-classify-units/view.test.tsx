import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {type StandardUnitCategory, type StandardUnitCategoryProblem, standardUnitsByCategory} from '../../../../types/standard-unit-categories.ts';
import {MeasureClassifyUnitsCore} from './view.tsx';

const categories = Object.keys(standardUnitsByCategory) as StandardUnitCategory[];

const fixture = (category: StandardUnitCategory): StandardUnitCategoryProblem => ({
    kind: 'standard-unit-category', category, value: 5,
    candidateUnits: categories.flatMap(group => group === category
        ? [...standardUnitsByCategory[group]]
        : [standardUnitsByCategory[group][0]])
});

const render = (data: StandardUnitCategoryProblem, isSolutionView: boolean, seed = 41): string => renderToStaticMarkup(
    <MeasureClassifyUnitsCore config={{}} payload={{
        problem: {type: 'measurement', data, labels: []}, viewId: 'measure-classify-units',
        targetLabels: [], seed, isSolutionView
    }} />
);

const displayedUnits = (html: string): string[] => [...html.matchAll(/data-unit="([^"]+)"/g)].map(([, unit]) => unit!);
const selectedUnits = (html: string): string[] => [...html.matchAll(/data-unit="([^"]+)" data-selected="true"/g)].map(([, unit]) => unit!);

describe('classify standard units by quantity', () => {
    it.each(categories)('selects every %s unit only in Solution Mode', category => {
        const data = fixture(category);
        const question = render(data, false);
        const solution = render(data, true);
        expect(question).toContain('Select all units that can fill the blank.');
        expect(question).not.toContain('data-selected');
        expect(question).not.toContain('data-role="unit-explanation"');
        expect(solution).toContain(`Each checked unit measures ${category} and can fill the blank separately.`);
        expect(selectedUnits(solution).sort()).toEqual([...standardUnitsByCategory[category]].sort());
        expect(displayedUnits(question)).toEqual(displayedUnits(solution));
        expect(displayedUnits(question).sort()).toEqual([...data.candidateUnits].sort());
        for (const html of [question, solution]) {
            expect(html).toContain(`>${category}</span>`);
            expect(html).toContain('>=</span>');
            expect(html).toContain('>5</span>');
            expect(html).toContain('aria-label="unit blank"');
        }
    });

    it('shows familiar names and symbols for the supported units', () => {
        const price = render(fixture('price'), true);
        expect(price).toContain('euros');
        expect(price).toContain('>€</span>');
        expect(price).toContain('euro cents');
        expect(render(fixture('length'), true)).toContain('>cm</span>');
        expect(render(fixture('duration'), true)).toContain('>min</span>');
        expect(render(fixture('capacity'), true)).toContain('>mL</span>');
        expect(render(fixture('mass'), true)).toContain('>kg</span>');
    });

    it('keeps candidate order deterministic and permits distinct seed orders', () => {
        const data = fixture('duration');
        expect(displayedUnits(render(data, false, 1))).toEqual(displayedUnits(render(data, true, 1)));
        expect(displayedUnits(render(data, false, 1))).not.toEqual(displayedUnits(render(data, false, 2)));
    });

    it('rejects a bank that leaves an appropriate unit out', () => {
        const data = fixture('price');
        expect(() => render({...data, candidateUnits: data.candidateUnits.filter(unit => unit !== 'cent')}, true))
            .toThrow('complete mixed set');
    });
});
