import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {RightPrismBase, RightPrismMeasuresProblem} from '../../../types/problems.ts';
import {RightPrismMeasuresGeneratorSchema, type RightPrismMeasuresGeneratorConfig} from './spec.ts';

const generatorId = 'right-prism-measures';
const integer = (minimum: number, maximum: number): number => minimum + Math.floor(random() * (maximum - minimum + 1));

export class RightPrismMeasuresGenerator implements ProblemGenerator<RightPrismMeasuresProblem, RightPrismMeasuresGeneratorConfig> {
    type = 'measurement' as const;
    schema = RightPrismMeasuresGeneratorSchema;

    generate(config: RightPrismMeasuresGeneratorConfig): ProblemStub<RightPrismMeasuresProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        const profile = config.profile;
        if (profile !== 'triangle-volume' && profile !== 'trapezoid-volume' && profile !== 'trapezoid-surface') {
            throw new GeneratorValidationError(generatorId, 'Choose a triangle or trapezoid right prism and the requested measure.');
        }
        const factor = integer(1, 3);
        const length = integer(4, 12);
        const upper = integer(2, 8);
        const [width, height, slant] = [3 * factor, 4 * factor, 5 * factor];
        const base: RightPrismBase = profile === 'triangle-volume' ? {kind: 'triangle', width, height, slant}
            : {kind: 'trapezoid', lower: upper + width, upper, height, slant};
        const edgeLengths = base.kind === 'triangle' ? [width, slant, height] : [base.lower, slant, base.upper, height];
        const baseArea = (base.kind === 'triangle' ? width : base.lower + base.upper) * height / 2;
        const lateralAreas = edgeLengths.map(side => side * length);
        const surfaceArea = lateralAreas.reduce((area, side) => area + side, 2 * baseArea);
        return {data: {
            kind: 'right-prism-measures', task: profile === 'trapezoid-surface' ? 'surface' : 'volume',
            base, length, unit: random() < 0.5 ? 'cm' : 'm', baseArea, lateralAreas, volume: baseArea * length, surfaceArea
        }};
    }
}
