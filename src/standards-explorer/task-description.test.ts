import {expect, it} from 'vitest';
import {splitTaskDescription} from './task-description.ts';

it('keeps task summaries and separates authored target or detail lines', () => {
    expect(splitTaskDescription('Review')).toEqual({summary: 'Review', details: []});
    expect(splitTaskDescription('Review\nTargets:\n- A: first: example\n- B\n')).toEqual({
        summary: 'Review',
        detailLabel: 'Targets',
        details: [{id: 'A', description: 'first: example'}, {id: 'B', description: ''}],
    });
    expect(splitTaskDescription('Review Details:\n- Example').detailLabel).toBe('Details');
});
