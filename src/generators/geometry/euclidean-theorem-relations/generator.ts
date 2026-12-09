import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {EuclideanTheoremKind} from '../../../types/euclidean-theorem-relations.ts';
import type {PlaneCoordinatePair} from '../../../types/geometry-problems.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {EuclideanTheoremRelationsProblem} from '../../../types/problems.ts';
import {euclideanTheoremRelations, isEuclideanTheoremKind} from '../../../types/problem-guards/euclidean-theorem-relations.ts';
import {triangleSectionProof} from '../../../types/triangle-similarity-proofs.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {EuclideanTheoremRelationsGeneratorSchema, type EuclideanTheoremRelationsGeneratorConfig} from './spec.ts';

function figure(theorem: EuclideanTheoremKind): Readonly<Record<string, PlaneCoordinatePair>> {
    const width = randomInteger(3, 7), height = randomInteger(3, 8);
    if (theorem === 'vertical-angles') {
        const slope = pick([-3, -2, -1, 1, 2, 3]);
        return {O: [0, 0], A: [-width, 0], B: [width, 0], C: [slope, height], D: [-slope, -height]};
    }
    if (theorem === 'bisector-locus') return {A: [-width, 0], B: [width, 0], M: [0, 0], P: [0, height], Q: [0, -randomInteger(2, 5)]};
    if (theorem === 'isosceles-base-angles') return {A: [0, height], B: [-width, 0], C: [width, 0], M: [0, 0]};
    if (theorem === 'triangle-midsegment') {
        const a: PlaneCoordinatePair = [2 * randomInteger(-2, 3), 2 * height], b: PlaneCoordinatePair = [-2 * width, 0], c: PlaneCoordinatePair = [2 * width, 0];
        const section = triangleSectionProof('proportional-section', [a, b, c], [1, 2]).figure;
        if (section.kind !== 'section') throw new GeneratorValidationError('euclidean-theorem-relations', 'Expected the midpoint section of the triangle.');
        return {A: a, B: b, C: c, D: section.d, E: section.e};
    }
    if (theorem === 'median-concurrency') {
        const apexOffset = randomInteger(-2, 3);
        return {A: [6 * apexOffset, 6 * height], B: [-6 * width, 0], C: [6 * width, 0], D: [0, 0],
            E: [3 * (apexOffset + width), 3 * height], F: [3 * (apexOffset - width), 3 * height], G: [2 * apexOffset, 2 * height]};
    }
    const shift = pick([-3, -2, -1, 0, 1, 2, 3]);
    if (theorem === 'diagonal-bisection') return {A: [0, 0], B: [2 * width, 0], C: [2 * (width + shift), 2 * height],
        D: [2 * shift, 2 * height], O: [width + shift, height]};
    return {A: [0, 0], B: [width, 0], C: [width + shift, height], D: [shift, height]};
}

export class EuclideanTheoremRelationsGenerator implements ProblemGenerator<EuclideanTheoremRelationsProblem, EuclideanTheoremRelationsGeneratorConfig> {
    type = 'shape' as const;
    schema = EuclideanTheoremRelationsGeneratorSchema;
    generate(config: EuclideanTheoremRelationsGeneratorConfig): ProblemStub<EuclideanTheoremRelationsProblem> {
        validateConfigFields('euclidean-theorem-relations', config, ['theorem']);
        if (!isEuclideanTheoremKind(config.theorem)) throw new GeneratorValidationError('euclidean-theorem-relations', 'Select a supported theorem.');
        const source = figure(config.theorem), swap = pick([true, false]), sx = pick([-1, 1]), sy = pick([-1, 1]);
        const tx = randomInteger(-3, 3), ty = randomInteger(-3, 3);
        const points: Record<string, PlaneCoordinatePair> = {};
        for (const [label, p] of Object.entries(source)) {
            points[label] = [tx + sx * p[swap ? 1 : 0], ty + sy * p[swap ? 0 : 1]];
        }
        return {data: euclideanTheoremRelations(config.theorem, points)};
    }
}
