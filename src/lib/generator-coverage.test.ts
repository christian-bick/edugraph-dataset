import {describe, expect, it} from 'vitest';
import {isGeneratorCoverageSource} from './generator-coverage.ts';

describe('generator coverage inputs', () => {
    it.each(['group/shared.ts', 'group/leaf/domain.ts', 'leaf/spec.ts', 'leaf/generator.ts', 'leaf/example.tsx'])(
        'covers %s', file => expect(isGeneratorCoverageSource(`src/generators/${file}`)).toBe(true));

    it.each(['src/lib/shared.ts', 'src/generators/leaf/checklist.md', 'src/generators/leaf/spec.test.ts',
        'src/generators/leaf/range.it.test.tsx', 'src/generators/leaf/domain.proof.test.ts',
        'src/generators/leaf/test-fixtures.ts', 'src/generators/group/domain-test-helpers.ts'])(
        'omits %s', file => expect(isGeneratorCoverageSource(file)).toBe(false));
});
