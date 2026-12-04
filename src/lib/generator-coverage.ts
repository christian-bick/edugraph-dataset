import {posix} from 'node:path';

// Vitest resolves coverage globs against its src/ root.
export const GENERATOR_COVERAGE_INCLUDE = ['generators/**/*.{ts,tsx}'];
export const GENERATOR_COVERAGE_EXCLUDE = ['**/*.test.{ts,tsx}', '**/*fixtures.ts', '**/*test-helpers.ts'];

/** Whether a normalized repository path belongs to the generator coverage gate. */
export function isGeneratorCoverageSource(path: string): boolean {
    if (!path.startsWith('src/generators/')) return false;
    const sourcePath = path.slice('src/'.length);
    return GENERATOR_COVERAGE_INCLUDE.some(pattern => posix.matchesGlob(sourcePath, pattern))
        && !GENERATOR_COVERAGE_EXCLUDE.some(pattern => posix.matchesGlob(sourcePath, pattern));
}
