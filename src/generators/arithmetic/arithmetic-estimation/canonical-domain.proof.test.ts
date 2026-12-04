import {readdirSync, readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {describe, expect, it} from 'vitest';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {canonicalEstimationCases, canonicalEstimationDomain, estimationConstructionContexts,
    hasCanonicalEstimationProfile, sampleCanonicalEstimation} from './canonical-domain.ts';
import {constructionContexts, expectedProofCoverage, operations} from './canonical-domain-test-helpers.ts';
import {estimationRelation} from './numeric-domain.ts';

const sourceContexts = operations.flatMap(constructionContexts);
const moduleDirectory = fileURLToPath(new URL('.', import.meta.url));
const proofFile = (operation: string) => `canonical-domain.${operation}.proof.test.ts`;
const proofRegistrations = (source: string) =>
    [...source.matchAll(/registerCanonicalOperationProof\(\s*'([a-z]+)'\s*\)/g)].map(match => match[1]);

describe.sequential('canonical estimation construction-context union', () => {
    // The proof runs in one file per operation; this inventory guards that each file still exists and runs its own operation.
    it('keeps exactly one proof file registering each operation', () => {
        const files = readdirSync(moduleDirectory).filter(file => /^canonical-domain\.[a-z]+\.proof\.test\.ts$/.test(file)).sort();
        expect(files).toEqual(operations.map(proofFile).sort());
        for (const operation of operations) {
            expect(proofRegistrations(readFileSync(`${moduleDirectory}/${proofFile(operation)}`, 'utf8'))).toEqual([operation]);
        }
    });

    it('retains the complete 84-context/47-cell proof and all pair/proposal paths across the four operations', () => {
        expect(sourceContexts).toHaveLength(84);
        expect(Object.keys(expectedProofCoverage).sort()).toEqual([...operations].sort());
        const total = Object.values(expectedProofCoverage).reduce((sum, value) => ({
            contexts: sum.contexts + value.contexts, cells: sum.cells + value.cells,
            pairPaths: sum.pairPaths + value.pairPaths, proposalPaths: sum.proposalPaths + value.proposalPaths
        }), {contexts: 0, cells: 0, pairPaths: 0, proposalPaths: 0});
        expect(total.contexts).toBe(84);
        expect(total.cells).toBe(47);
        expect(total.pairPaths).toBeGreaterThan(1000000);
        expect(total.proposalPaths).toBeGreaterThan(10000000);
    });

    it('retains legitimate proposals that disappear if construction floors are substituted or widened', () => {
        const small = estimationRelation({operation: 'subtraction', minimum: 0, maximum: 20}, 9, 10)!;
        expect(canonicalEstimationCases(small, false, createCanonicalNumericRange(20, 5))
            .some(proposal => proposal.proposedAnswer === 15)).toBe(true);
        const positive = estimationRelation({operation: 'subtraction', minimum: 120, maximum: 1000}, 121, 120)!;
        expect(canonicalEstimationCases(positive, false, createCanonicalNumericRange(1000, 120))
            .some(proposal => proposal.proposedAnswer === 122)).toBe(true);
        expect(estimationConstructionContexts('subtraction', createCanonicalNumericRange(1000, 120)))
            .toContainEqual({operation: 'subtraction', minimum: 120, maximum: 1000});
    });

    it('rejects invalid canonical contracts and returns known-empty cells directly', () => {
        expect(() => canonicalEstimationDomain('addition', true, {min: 0, max: 1000} as never)).toThrow();
        expect(() => canonicalEstimationDomain('addition', false, createCanonicalNumericRange(1000), 0)).toThrow();
        expect(() => canonicalEstimationDomain('addition', true, {...createCanonicalNumericRange(1000), maximumAbove: 10})).toThrow();
        expect(() => canonicalEstimationDomain('unsupported' as never, true, createCanonicalNumericRange(1000))).toThrow();
        expect(sampleCanonicalEstimation('multiplication', false, createCanonicalNumericRange(120))).toBeNull();
        expect(hasCanonicalEstimationProfile('division', false, createCanonicalNumericRange(1000, 100))).toBe(false);
        expect(hasCanonicalEstimationProfile('addition', true, createCanonicalNumericRange(1000, 5))).toBe(false);
    });
});
