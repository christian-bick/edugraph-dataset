import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {planeSheet, proveSection, sectionPolyhedron} from '../../../types/problem-guards/solid-plane-section.ts';
import type {SectionCuttingPlane, SectionOrientation, SectionSolid, SolidPlaneSectionProblem} from '../../../types/problems.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {SolidPlaneSectionsGeneratorSchema, type SolidPlaneSectionsGeneratorConfig} from './spec.ts';

const frames = [[8, 6, 6], [9, 6, 7], [10, 7, 8], [11, 8, 7]] as const;
const orientations = ['horizontal', 'vertical', 'slanted'] as const;
const q = (numerator: number, denominator = 1) => makeSignedRational(numerator, denominator);
const vector = (x: number, y: number, z: number) => ({x: q(x), y: q(y), z: q(z)});
const boundsTo = (maximum: number) => [q(-1), q(maximum + 1)] as const;
const pick = <T>(options: readonly T[]): T => options[Math.floor(random() * options.length)]!;

function choosePlane(solid: SectionSolid, orientation: SectionOrientation, width: number, depth: number, height: number, position: number): SectionCuttingPlane {
    if (orientation === 'horizontal') return {normal: vector(0, 0, 1), constant: q(height * position, 4)};
    if (orientation === 'slanted') return {normal: vector(1, 1, 1), constant: q(Math.min(width, depth, height) * position, 4)};
    return solid === 'rectangular-prism'
        ? {normal: vector(1, 1, 0), constant: q(Math.min(width, depth) * position, 4)}
        : {normal: vector(1, 0, 0), constant: q(width * position, 8)};
}

export class SolidPlaneSectionsGenerator implements ProblemGenerator<SolidPlaneSectionProblem, SolidPlaneSectionsGeneratorConfig> {
    type = 'shape' as const;
    schema = SolidPlaneSectionsGeneratorSchema;

    generate(config: SolidPlaneSectionsGeneratorConfig): ProblemStub<SolidPlaneSectionProblem> {
        validateConfigFields('solid-plane-sections', config, ['solid']);
        const {solid} = config;
        if (solid !== 'rectangular-prism' && solid !== 'rectangular-pyramid') {
            throw new GeneratorValidationError('solid-plane-sections', 'Choose one of the two supported rectangular solids.');
        }
        const [width, depth, height] = pick(frames);
        const dimensions = {width: q(width), depth: q(depth), height: q(height)};
        const geometry = sectionPolyhedron(solid, dimensions);
        const orientation = pick(orientations);
        const plane = choosePlane(solid, orientation, width, depth, height, pick([1, 2, 3]));
        const section = proveSection(geometry, plane);
        const extent = Math.ceil(plane.constant.numerator / plane.constant.denominator);
        const sheet = planeSheet(plane, {
            x: boundsTo(width),
            y: boundsTo(orientation === 'slanted' ? extent : depth),
            z: boundsTo(orientation === 'slanted' ? extent : height)
        });
        if (!section || !sheet) throw new GeneratorValidationError('solid-plane-sections', 'The cutting plane must define a single proved section.');
        return {data: {kind: 'solid-plane-sections', solid, dimensions, geometry, plane, sheet, section, orientation}};
    }
}
