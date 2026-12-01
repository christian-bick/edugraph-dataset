import {describe, expect, it} from 'vitest';
import {normalizeVqaChecklistText} from './vqa-checklist.ts';

describe('normalizeVqaChecklistText', () => {
    it('preserves LF bytes and every other whitespace distinction', () => {
        const text = '\n- **Identity:**  Required task.  \n\n\t- Work.\n';
        expect(normalizeVqaChecklistText(text)).toBe(text);
        expect(normalizeVqaChecklistText('')).toBe('');
        expect(normalizeVqaChecklistText('isolated\rcarriage return')).toBe('isolated\rcarriage return');
    });

    it('normalizes CRLF and mixed line endings without trimming', () => {
        expect(normalizeVqaChecklistText('\r\n- Task.  \r\n\n\t- Work.\r\n'))
            .toBe('\n- Task.  \n\n\t- Work.\n');
    });
});
