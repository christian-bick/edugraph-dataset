import type {MassEstimateProblem} from '../../../../types/problems.ts';

/** Groups only the provided reference collection; it never infers mass from picture size. */
export function referenceGroups(referenceCount: number, unit: MassEstimateProblem['unit']): number[] {
    const groupSize = unit === 'g' && referenceCount >= 100 ? 100 : 1;
    return [
        ...Array.from({length: Math.floor(referenceCount / groupSize)}, () => groupSize),
        ...Array.from({length: referenceCount % groupSize}, () => 1)
    ];
}

export function referenceLayout({referenceCount, unit}: Pick<MassEstimateProblem, 'referenceCount' | 'unit'>) {
    const groups = referenceGroups(referenceCount, unit);
    const boxed = groups.some(count => count > 1);
    const columns = boxed ? 2 : unit === 'g' ? 5 : Math.min(4, groups.length);
    return {groups, boxed, columns};
}
