import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {RevolutionProblem} from '../../../types/solid-volume-argument-problems.ts';
import {RegionRevolutionRelationsGeneratorSchema, type RegionRevolutionRelationsGeneratorConfig} from './spec.ts';

export class RegionRevolutionRelationsGenerator implements ProblemGenerator<RevolutionProblem, RegionRevolutionRelationsGeneratorConfig> {
    type = 'shape' as const;
    schema = RegionRevolutionRelationsGeneratorSchema;

    generate() {
        const profiles = ['rectangle-edge', 'rectangle-offset', 'right-triangle', 'semicircle'] as const;
        const profile = profiles[Math.floor(random() * profiles.length)]!;
        const radius = 2 + Math.floor(5 * random());
        const height = profile === 'semicircle' ? 2 * radius : 4 + Math.floor(7 * random());
        const gap = profile === 'rectangle-offset' ? 2 + Math.floor(4 * random()) : 0;
        return {data: {profile, radius, height, gap}};
    }
}
