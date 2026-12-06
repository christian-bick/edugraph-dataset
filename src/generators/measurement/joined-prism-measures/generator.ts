import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {JoinedPrismMeasuresProblem} from '../../../types/problems.ts';
import {JoinedPrismMeasuresGeneratorSchema, type JoinedPrismMeasuresGeneratorConfig} from './spec.ts';

const generatorId = 'joined-prism-measures';
const integer = (minimum: number, maximum: number): number => minimum + Math.floor(random() * (maximum - minimum + 1));
function totals(componentVolumes: readonly [number, number], componentSurfaceAreas: readonly [number, number], contactArea: number) {
    return {componentVolumes, componentSurfaceAreas, contactArea,
        totalVolume: componentVolumes[0] + componentVolumes[1],
        exteriorSurfaceArea: componentSurfaceAreas[0] + componentSurfaceAreas[1] - 2 * contactArea};
}

export class JoinedPrismMeasuresGenerator implements ProblemGenerator<JoinedPrismMeasuresProblem, JoinedPrismMeasuresGeneratorConfig> {
    type = 'measurement' as const;
    schema = JoinedPrismMeasuresGeneratorSchema;

    generate(config: JoinedPrismMeasuresGeneratorConfig): ProblemStub<JoinedPrismMeasuresProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        const profile = config.profile;
        if (profile !== 'cube-volume' && profile !== 'prism-volume' && profile !== 'cube-surface' && profile !== 'prism-surface') {
            throw new GeneratorValidationError(generatorId, 'Choose the component solids and the requested measure.');
        }
        const base = {kind: 'joined-prism-measures', unit: random() < 0.5 ? 'cm' : 'm',
            task: profile.endsWith('-volume') ? 'volume' : 'surface'} as const;
        if (profile.startsWith('cube-')) {
            const lowerEdge = integer(6, 12);
            const upperEdge = integer(2, lowerEdge - 1);
            return {data: {...base, assembly: 'cubes', lowerEdge, upperEdge,
                ...totals([lowerEdge ** 3, upperEdge ** 3], [6 * lowerEdge ** 2, 6 * upperEdge ** 2], upperEdge ** 2)}};
        }
        const factor = integer(1, 3);
        const [leftWidth, rightWidth, commonHeight, leftSlant, rightSlant] = [5, 9, 12, 13, 15].map(value => value * factor) as [number, number, number, number, number];
        const depth = integer(3, 10);
        const baseAreas = [leftWidth * commonHeight / 2, rightWidth * commonHeight / 2] as const;
        return {data: {...base, assembly: 'triangular-prisms', leftWidth, rightWidth, commonHeight, leftSlant, rightSlant, depth, baseAreas,
            ...totals([baseAreas[0] * depth, baseAreas[1] * depth], [2 * baseAreas[0] + (leftWidth + leftSlant + commonHeight) * depth,
                2 * baseAreas[1] + (rightWidth + rightSlant + commonHeight) * depth], commonHeight * depth)}};
    }
}
