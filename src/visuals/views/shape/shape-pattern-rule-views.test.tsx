import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {ShapePatternProblem} from '../../../types/problems.ts';
import {ShapePatternRuleChoiceCore} from './shape-pattern-rule-choice/view.tsx';
import {ShapePatternRuleDescriptionCore} from './shape-pattern-rule-description/view.tsx';

const growth: ShapePatternProblem = {
    patternKind: 'growth-parity', recurrence: {kind: 'add-square', initialSquareCount: 3, squareCountIncrease: 1},
    sequence: Array.from({length: 6}, (_, index) => ({
        position: index + 1,
        tokens: Array.from({length: index + 3}, () => ({shape: 'square' as const, orientation: 0 as const}))
    })), emergentFeature: {kind: 'position-count-parity'}
};

const rotation: ShapePatternProblem = {
    patternKind: 'rotation-axis', recurrence: {kind: 'quarter-turn-clockwise', initialOrientation: 180, quarterTurnsPerTerm: 1},
    sequence: ([180, 270, 0, 90, 180, 270] as const).map((orientation, index) => ({
        position: index + 1, tokens: [{shape: 'triangle', orientation}]
    })), emergentFeature: {kind: 'position-axis-parity'}
};

function render(mode: 'choice' | 'description', data: ShapePatternProblem, isSolutionView: boolean, seed = 0) {
    const payload = {problem: {type: 'shape' as const, data, labels: []}, targetLabels: [], seed, isSolutionView};
    return mode === 'choice'
        ? renderToStaticMarkup(<ShapePatternRuleChoiceCore config={{}} payload={{...payload, viewId: 'shape-pattern-rule-choice'}} />)
        : renderToStaticMarkup(<ShapePatternRuleDescriptionCore config={{}} payload={{...payload, viewId: 'shape-pattern-rule-description'}} />);
}

describe('geometric pattern rule views', () => {
    it.each(['choice', 'description'] as const)('shows all six frames and all 33 squares in both modes of the %s view', mode => {
        for (const isSolutionView of [false, true]) {
            const markup = render(mode, growth, isSolutionView);
            expect(markup.match(/data-role="shape-pattern-frame"/g)).toHaveLength(6);
            expect(markup.match(/aria-label="Square"/g)).toHaveLength(33);
        }
    });

    it('lets the learner choose, varying option order by seed without showing the answer in the question', () => {
        const question = render('choice', rotation, false, 1);
        const solution = render('choice', rotation, true, 1);
        expect(question.match(/data-role="pattern-rule-option"/g)).toHaveLength(3);
        expect(question).not.toContain('data-selected');
        expect(question).not.toContain('data-role="shape-transition-check"');
        expect(question.indexOf('quarter-turn clockwise')).toBeGreaterThan(question.indexOf('quarter-turn counterclockwise'));
        const checkedOption = solution.match(/data-selected="true"[^>]*>.*?<\/li>/)?.[0];
        expect(checkedOption).toContain('Turn the triangle a quarter-turn clockwise each time.');
    });

    it.each([
        [growth, 'Start with 3 squares.', ['3 + 1 = 4 squares', '4 + 1 = 5 squares', '5 + 1 = 6 squares', '6 + 1 = 7 squares', '7 + 1 = 8 squares']],
        [rotation, 'Start with a triangle pointing down.', ['down → left', 'left → up', 'up → right', 'right → down', 'down → left']]
    ] as const)('withholds the rule in the written question and checks all exact transitions in the solution', (data, rule, expected) => {
        const question = render('description', data, false);
        const solution = render('description', data, true);
        expect(question).toContain('Describe the rule in words.');
        expect(question).not.toContain('data-role="pattern-rule-option"');
        expect(question).not.toContain(rule);
        expect(solution).toContain(rule);
        expect(solution).not.toContain('data-role="pattern-rule-option"');
        const checks = [...solution.matchAll(/data-role="shape-transition-check">([^<]+)</g)].map(([, check]) => check);
        expect(checks).toEqual(expected);
    });

    it('rejects a sequence that contradicts its recurrence', () => {
        const invalid = {...rotation, sequence: [...rotation.sequence.slice(0, 5), {position: 6, tokens: [{shape: 'triangle' as const, orientation: 0 as const}]}]};
        expect(() => render('choice', invalid, false)).toThrow('complete quarter-turn triangle sequence');
    });
});
