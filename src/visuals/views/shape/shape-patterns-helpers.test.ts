import {describe, expect, it} from 'vitest';
import {ShapePatternProblem} from '../../../types/problems.ts';
import {
    buildShapePatternPresentation,
    isTermWithheld,
    shouldRevealEvidence,
    shouldRevealExplanation,
    validateShapePattern
} from './shape-patterns-helpers.ts';

function growthProblem(initialSquareCount: 1 | 3 = 1): ShapePatternProblem {
    return {
        patternKind: 'growth-parity',
        recurrence: {
            kind: 'add-square',
            initialSquareCount,
            squareCountIncrease: 1
        },
        sequence: Array.from({length: 6}, (_, index) => ({
            position: index + 1,
            tokens: Array.from({length: index + initialSquareCount}, () => ({
                shape: 'square' as const,
                orientation: 0 as const
            }))
        })),
        emergentFeature: {kind: 'position-count-parity'}
    };
}

function rotationProblem(initialOrientation: 0 | 180 = 0): ShapePatternProblem {
    const orientations = initialOrientation === 0 ? [0, 90, 180, 270, 0, 90] as const : [180, 270, 0, 90, 180, 270] as const;
    return {
        patternKind: 'rotation-axis',
        recurrence: {
            kind: 'quarter-turn-clockwise',
            initialOrientation,
            quarterTurnsPerTerm: 1
        },
        sequence: orientations.map((orientation, index) => ({
            position: index + 1,
            tokens: [{shape: 'triangle', orientation}]
        })),
        emergentFeature: {kind: 'position-axis-parity'}
    };
}

describe('shape-pattern view helpers', () => {
    it.each(['generate', 'identify', 'explain'] as const)(
        'projects a complete %s task from the same neutral growth pattern',
        task => {
            const presentation = buildShapePatternPresentation(growthProblem(), task, 17);
            expect(presentation.sequence).toHaveLength(6);
            expect(presentation.givenTermCount).toBe(4);
            expect(presentation.rule).toContain('Add 1 square');
            expect(presentation.feature).toContain('Odd-positioned');
            expect(presentation.evidence).toHaveLength(2);
            expect(presentation.explanation).toContain('Adding 1 switches odd to even');
            expect(presentation.featureOptions).toContain(presentation.feature);
            expect(presentation.prompt).not.toBe('');
        }
    );

    it('derives rotation captions, feature, evidence, and explanation from typed mathematics', () => {
        const presentation = buildShapePatternPresentation(rotationProblem(), 'explain', 29);
        expect(presentation.sequence.map(term => term.caption)).toEqual([
            'Triangle points up',
            'Triangle points right',
            'Triangle points down',
            'Triangle points left',
            'Triangle points up',
            'Triangle points right'
        ]);
        expect(presentation.feature).toContain('odd positions point vertically');
        expect(presentation.evidence[0].observation).toContain('up, down, and up');
        expect(presentation.explanation).toContain('switches the triangle');
    });

    it('projects the correct starting rule, captions and parity observations for alternate starts', () => {
        const growth = buildShapePatternPresentation(growthProblem(3), 'explain', 29);
        expect(growth.rule).toBe('Start with 3 squares. Add 1 square to make each new figure.');
        expect(growth.sequence.map(term => term.caption)).toEqual(['3 squares', '4 squares', '5 squares', '6 squares', '7 squares', '8 squares']);
        expect(growth.evidence[0].observation).toBe('The square counts are 3, 5, and 7.');
        expect(growth.explanation).toContain('starts with 3 squares');
        const rotation = buildShapePatternPresentation(rotationProblem(180), 'explain', 29);
        expect(rotation.rule).toContain('Start with a downward-pointing triangle');
        expect(rotation.sequence[1].caption).toBe('Triangle points left');
        expect(rotation.evidence[0].observation).toBe('The triangles point down, up, and down.');
    });

    it('shuffles identification options deterministically from the render seed', () => {
        const data = growthProblem();
        expect(buildShapePatternPresentation(data, 'identify', 17).featureOptions)
            .toEqual(buildShapePatternPresentation(data, 'identify', 17).featureOptions);
        const orders = new Set(Array.from({length: 40}, (_, seed) => (
            buildShapePatternPresentation(data, 'identify', seed).featureOptions.join('|')
        )));
        expect(orders.size).toBeGreaterThan(1);
    });

    it('rejects incomplete sequences, contradictory recurrence, geometry, and invalid seeds', () => {
        const incomplete = growthProblem();
        incomplete.sequence.pop();
        expect(() => validateShapePattern(incomplete)).toThrow();
        const sparse = rotationProblem();
        delete sparse.sequence[2];
        expect(() => validateShapePattern(sparse)).toThrow('six-term');

        const invalidRecurrence = growthProblem();
        if (invalidRecurrence.patternKind !== 'growth-parity') throw new Error('Expected growth pattern.');
        invalidRecurrence.recurrence.squareCountIncrease = 2 as 1;
        expect(() => validateShapePattern(invalidRecurrence)).toThrow();

        const invalidGeometry = rotationProblem();
        invalidGeometry.sequence[1].tokens[0].orientation = 0;
        expect(() => validateShapePattern(invalidGeometry)).toThrow();

        expect(() => buildShapePatternPresentation(growthProblem(), 'identify', 1.5)).toThrow();
    });

    it('withholds and reveals only the fields owned by each view mode', () => {
        expect(isTermWithheld('generate', 4, false)).toBe(false);
        expect(isTermWithheld('generate', 5, false)).toBe(true);
        expect(isTermWithheld('generate', 6, true)).toBe(false);
        expect(isTermWithheld('identify', 5, false)).toBe(false);

        expect(shouldRevealEvidence('identify', false)).toBe(false);
        expect(shouldRevealEvidence('identify', true)).toBe(true);
        expect(shouldRevealEvidence('generate', true)).toBe(false);
        expect(shouldRevealExplanation('explain', false)).toBe(false);
        expect(shouldRevealExplanation('explain', true)).toBe(true);
        expect(shouldRevealExplanation('identify', true)).toBe(false);
    });
});
