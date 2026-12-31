import {describe, expect, it} from 'vitest';
import {canonicalRangeProfiles} from '../../../lib/canonical-range-labels.ts';
import {CANONICAL_RANGE_THRESHOLDS, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {canonicalEstimationCases, canonicalEstimationDomain, estimationQuantities,
    hasCanonicalEstimationProfile} from './canonical-domain.ts';
import {estimationRawRows, estimationRelation} from './numeric-domain.ts';
import {estimationProposalCases, proposalSeedCount} from './proposal-domain.ts';
import {estimationWidthPairs} from './profile-support.ts';

export const operations = ['addition', 'subtraction', 'multiplication', 'division'] as const;
type Operation = typeof operations[number];

// Captured from the original exhaustive proof. Each operation suite verifies its
// actual counts, so the aggregate inventory retains the cross-operation guarantees
// without sharing mutable state between Vitest workers.
export const expectedProofCoverage = {
    addition: {contexts: 21, cells: 13, pairPaths: 2316720, proposalPaths: 32433924},
    subtraction: {contexts: 21, cells: 18, pairPaths: 1595460, proposalPaths: 22336051},
    multiplication: {contexts: 21, cells: 4, pairPaths: 3151, proposalPaths: 44065},
    division: {contexts: 21, cells: 12, pairPaths: 2209, proposalPaths: 30753}
} as const;

export const constructionContexts = (operation: Operation) => [5, 10, 20, 100, 120, 1000].flatMap(maximum =>
    [0, 5, 10, 20, 100, 120].filter(minimum => minimum < maximum).map(minimum => ({operation, minimum, maximum})));
const cellKey = (operation: string, zero: boolean, min: number, max: number) => `${operation}:${zero}:${min}:${max}`;
const profiles = canonicalRangeProfiles.filter(({range}) => range.max <= 1000);

/** Register one operation's unchanged exhaustive proof with state owned by its file. */
export function registerCanonicalOperationProof(operation: Operation): void {
    describe.sequential('canonical estimation construction-context union', () => {
        const proof = {expected: new Map<string, number>(), contexts: 0, pairPaths: 0, proposalPaths: 0};
        const sourceContexts = constructionContexts(operation);

        it.each(sourceContexts)('preserves every $operation pair/proposal path in the original construction context from $minimum to $maximum', ({operation, minimum, maximum}) => {
            const expected = proof.expected;
            let pairPaths = 0, proposalPaths = 0;
            const source = {operation, minimum, maximum};
            for (const row of estimationRawRows(source)) for (let second = row.secondMin; second <= row.secondMax; second++) {
                const data = estimationRelation(source, row.first, second);
                if (!data) continue;
                const proposals = estimationProposalCases(data);
                if (!proposals.length) continue;
                pairPaths++;
                const values = estimationQuantities(data), baseMin = Math.min(...values), baseMax = Math.max(...values);
                for (const proposal of proposals) {
                    proposalPaths++;
                    const min = Math.min(baseMin, proposal.proposedAnswer, proposal.roundedProposedAnswer);
                    const max = Math.max(baseMax, proposal.proposedAnswer, proposal.roundedProposedAnswer);
                    const upper = CANONICAL_RANGE_THRESHOLDS.find(bound => max <= bound)!;
                    const lower = [120, 100, 20, 10, 5, 0].find(bound => min >= bound)!;
                    if (minimum > lower || maximum < upper) throw new Error('A contributing old context was excluded');
                    const key = cellKey(operation, min === 0, lower, upper);
                    expected.set(key, (expected.get(key) ?? 0) + row.pairWeight * proposal.seeds / proposalSeedCount);
                }
            }
            proof.contexts++;
            proof.pairPaths += pairPaths;
            proof.proposalPaths += proposalPaths;
        }, 60000);

        it('checks the complete ' + operation + ' context union against every canonical cell', () => {
            const {expected, contexts, pairPaths, proposalPaths} = proof;
            let cells = 0;
            for (const zero of [false, true]) for (const {range} of profiles) {
                const domain = canonicalEstimationDomain(operation, zero, range);
                const mass = expected.get(cellKey(operation, zero, range.min, range.max)) ?? 0;
                expect(domain.weight).toBeCloseTo(mass, 9);
                expect(hasCanonicalEstimationProfile(operation, zero, range)).toBe(mass > 0);
                if (domain.weight) cells++;
                const partitions = [1, 2, 3].map(digits => canonicalEstimationDomain(operation, zero, range, digits));
                expect(partitions.reduce((sum, part) => sum + part.weight, 0)).toBeCloseTo(domain.weight, 9);
                const paths = (rows: typeof domain.rows) => rows.flatMap(row => row.seconds.map((second, index) =>
                    `${row.source.minimum}:${row.source.maximum}:${row.first}:${second}:${row.masses[index]}`)).sort();
                expect(paths(partitions.flatMap(part => part.rows))).toEqual(paths(domain.rows));
                const pairs = new Set<string>();
                for (const [index, partition] of partitions.entries()) for (const row of partition.rows) for (const second of row.seconds) {
                    const data = estimationRelation(row.source, row.first, second)!;
                    if (String(Math.min(data.num1, data.num2)).length !== index + 1) throw new Error('Operand width profile is false');
                    pairs.add([index + 1, String(Math.max(data.num1, data.num2)).length].join());
                }
                expect(pairs).toEqual(new Set((estimationWidthPairs(operation, zero, range) ?? []).map(pair => pair.join())));
                const seen = new Set<string>();
                for (const row of domain.rows) {
                    const key = `${row.source.minimum}:${row.source.maximum}:${row.first}`;
                    if (seen.has(key) || new Set(row.seconds).size !== row.seconds.length) throw new Error('Duplicated an old construction path');
                    seen.add(key);
                    for (const second of [row.seconds[0]!, row.seconds.at(-1)!]) {
                        const data = estimationRelation(row.source, row.first, second)!;
                        const cases = canonicalEstimationCases(data, zero, range);
                        for (const proposal of [cases[0]!, cases.at(-1)!]) {
                            if (!hasCanonicalRangeWitness(estimationQuantities({...data, proposal}), range)) throw new Error('False canonical claim');
                        }
                    }
                }
            }
            expect(contexts).toBe(21);
            expect(cells).toBe(expectedProofCoverage[operation].cells);
            expect(expected.size).toBe(expectedProofCoverage[operation].cells);
            expect({contexts, cells, pairPaths, proposalPaths}).toEqual(expectedProofCoverage[operation]);
        }, 60000);
    });
}
