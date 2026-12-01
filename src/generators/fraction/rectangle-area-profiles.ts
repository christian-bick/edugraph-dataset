import {GeneratorValidationError} from '../../lib/errors.ts';
import {requiredNumberLabels} from '../../lib/fraction-claims.ts';
import type {RequiredNumberQuantity} from '../../lib/fraction-claims.ts';
import {random} from '../../lib/random.ts';
import {fractionRectangleCandidates} from './rectangle-area-domain.ts';
import type {FractionRectangleCandidate} from './rectangle-area-domain.ts';

export type RectangleRelation = 'area-product' | 'lattice-product' | 'tiling-proof';
export type RectangleNumberProfile = Readonly<{candidateIndices: readonly number[]}>;

/** Explicit mathematical quantities, including required answers in Question mode. */
export function rectangleQuantityContract(candidate: FractionRectangleCandidate, relation: RectangleRelation) {
    const {length, width, partitionDenominator: L, rows, columns} = candidate;
    const fraction = (numerator: number, denominator: number): RequiredNumberQuantity =>
        ({form: 'fraction', numerator, denominator});
    const sides = [fraction(length.numerator, length.denominator), fraction(width.numerator, width.denominator)];
    const quantities: RequiredNumberQuantity[] = [...sides,
        fraction(length.numerator * width.numerator, length.denominator * width.denominator)];
    if (relation !== 'area-product') quantities.push(fraction(1, L));
    if (relation === 'tiling-proof') quantities.push(fraction(1, L * L), fraction(columns, L * L),
        fraction(rows * columns, L * L), ...[rows, columns, rows * columns].map(value =>
            ({form: 'integer', value} as const)));
    // Only the two fractional side operands form an assessed common/unlike group.
    // Equivalent products, lattice steps and repeated proof lines are not extra operands.
    return {quantities, operandGroups: [sides]};
}

function profilesFor(relation: RectangleRelation) {
    const groups = new Map<string, {labels: string[]; candidateIndices: number[]}>();
    fractionRectangleCandidates.forEach((candidate, index) => {
        const contract = rectangleQuantityContract(candidate, relation);
        const labels = requiredNumberLabels(contract.quantities, contract.operandGroups), key = JSON.stringify(labels);
        const group = groups.get(key) ?? {labels, candidateIndices: []};
        group.candidateIndices.push(index); groups.set(key, group);
    });
    return [...groups.values()].map(({labels, candidateIndices}) => ({labels,
        value: {candidateIndices} as RectangleNumberProfile,
        mass: candidateIndices.length / fractionRectangleCandidates.length}));
}

/** Selection weights retain the original uniform law over all 318 ordered candidates. */
export const rectangleNumberProfiles = {
    'area-product': profilesFor('area-product'),
    'lattice-product': profilesFor('lattice-product'),
    'tiling-proof': profilesFor('tiling-proof')
} as const;

export function sampleRectangleCandidate(profile: RectangleNumberProfile | undefined,
    relation: RectangleRelation, moduleName: string): FractionRectangleCandidate {
    const indices = profile?.candidateIndices;
    const admitted = Array.isArray(indices) && rectangleNumberProfiles[relation].some(({value}) =>
        indices.length === value.candidateIndices.length && indices.every((index, i) => index === value.candidateIndices[i]));
    if (!admitted) throw new GeneratorValidationError(moduleName, 'A complete admitted number profile is required.');
    return fractionRectangleCandidates[indices[Math.floor(random() * indices.length)]!]!;
}
