import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {GeometricDesignProblem} from '../../../types/problems.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import {GeometricDesignConstraintsGeneratorSchema, type GeometricDesignConstraintsGeneratorConfig} from './spec.ts';

const integer = (low: number, high: number): number => low + Math.floor(random() * (high - low + 1));

export class GeometricDesignConstraintsGenerator implements ProblemGenerator<GeometricDesignProblem, GeometricDesignConstraintsGeneratorConfig> {
    type = 'shape' as const;
    schema = GeometricDesignConstraintsGeneratorSchema;

    generate(config: GeometricDesignConstraintsGeneratorConfig) {
        validateConfigFields('geometric-design-constraints', config, ['profile']);
        const {profile} = config;
        if (!profile) throw new GeneratorValidationError('geometric-design-constraints', 'Choose a design brief.');
        if (profile === 'page-grid') {
            const ratio = [[2, 1], [3, 2], [4, 3], [5, 3]][integer(0, 3)]! as [number, number];
            const scale = integer(14, 29);
            const widths = [scale * ratio[0], scale * ratio[1]] as const, gutter = integer(5, 10);
            return {data: {kind: 'page-grid' as const, ratio, widths, gutter, total: widths[0] + widths[1] + gutter}};
        }
        if (profile === 'rectangular-yard') {
            const side = integer(7, 24);
            return {data: {kind: 'rectangular-yard' as const, perimeter: 4 * side, side, area: side * side,
                alternateSides: [side - 1, side + 1] as const, alternateArea: (side - 1) * (side + 1)}};
        }
        const exactVolume = [24, 30, 36, 40, 48, 60, 72][integer(0, 6)]!;
        const maximumDimension = integer(8, 10);
        const cases: Extract<GeometricDesignProblem, {kind: 'box'}>['cases'][number][] = [];
        for (let l = 1; l <= maximumDimension; l++) {
            for (let w = 1; w <= l; w++) {
                const h = exactVolume / (l * w);
                if (!Number.isInteger(h) || h < 1 || h > w) continue;
                cases.push({dimensions: [l, w, h], surface: 2 * (l * w + l * h + w * h)});
            }
        }
        return {data: {kind: 'box' as const, exactVolume, maximumDimension,
            cases: cases.sort((a, b) => a.surface - b.surface)}};
    }
}

export default new GeometricDesignConstraintsGenerator();
