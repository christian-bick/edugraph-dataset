import {GeneratorValidationError} from '../../lib/errors.ts';

/** Candidate indices refer to the owner's existing, ordered shape/range domain. */
export interface NumberPartition<Shape extends string> {
    readonly shape: Shape;
    readonly upper: number;
    readonly candidateIndices: readonly number[];
}

export function admittedNumberPartition<Shape extends string>(value: NumberPartition<Shape>,
    partitions: readonly NumberPartition<Shape>[], owner: string): NumberPartition<Shape> {
    const indices = value.candidateIndices;
    if (Array.isArray(indices)) {
        const admitted = partitions.find(profile => profile.shape === value.shape && profile.upper === value.upper
            && profile.candidateIndices[0] === indices[0]);
        if (admitted && indices.length === admitted.candidateIndices.length
            && admitted.candidateIndices.every((index, i) => index === indices[i])) return admitted;
    }
    throw new GeneratorValidationError(owner, 'Choose a complete admitted number profile.');
}
