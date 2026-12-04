import {expect, it} from 'vitest';
import {reviewPolicyChanges} from './review-policy-changes.ts';

it('rejects files outside the repository and directory arguments before inspecting the checkout', () => {
    for (const file of ['../AGENTS.md', '..', '.', '/docs/spec-general.md', 'C:\\outside.md', 'C:relative.md', 'docs/']) {
        expect(() => reviewPolicyChanges('missing checkout', undefined, [file])).toThrow('repository-relative file path');
    }
});
