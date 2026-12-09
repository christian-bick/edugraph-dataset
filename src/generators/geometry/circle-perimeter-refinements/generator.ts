import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {CirclePerimeterRefinementProblem} from '../../../types/solid-volume-argument-problems.ts';
import {CirclePerimeterRefinementsGeneratorSchema, type CirclePerimeterRefinementsGeneratorConfig} from './spec.ts';

export class CirclePerimeterRefinementsGenerator implements ProblemGenerator<CirclePerimeterRefinementProblem, CirclePerimeterRefinementsGeneratorConfig> {
    type = 'shape' as const;
    schema = CirclePerimeterRefinementsGeneratorSchema;

    generate() {
        const first = 2 + Math.floor(7 * random());
        const second = first + 2 + Math.floor(8 * random());
        const initial = random() < 0.5 ? 4 : 6;
        const sides = [initial, initial * 2, initial * 4, initial * 8];
        const perimeterRows = sides.map(n => {
            const factor = 2 * n * Math.sin(Math.PI / n);
            return {sides: n, perimeters: [first * factor, second * factor] as const};
        });
        return {data: {radii: [first, second] as const, sides, perimeterRows}};
    }
}
