import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isJoinedPrismMeasuresProblem} from '../../../types/problem-guards/joined-prism-measures.ts';
import {JoinedPrismMeasuresGenerator} from './generator.ts';

const generator = new JoinedPrismMeasuresGenerator();
const profiles = ['cube-volume', 'prism-volume', 'cube-surface', 'prism-surface'] as const;

it.each(profiles)('proves complete disjoint volume and exterior area in the %s profile', profile => {
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data} = generator.generate({profile});
        expect(isJoinedPrismMeasuresProblem(data)).toBe(true);
        expect(data.assembly).toBe(profile.startsWith('cube-') ? 'cubes' : 'triangular-prisms');
        expect(data.task).toBe(profile.endsWith('-volume') ? 'volume' : 'surface');
        expect(isJoinedPrismMeasuresProblem({...data, contactArea: data.contactArea + 1})).toBe(false);
        expect(isJoinedPrismMeasuresProblem({...data, exteriorSurfaceArea: data.exteriorSurfaceArea + data.contactArea})).toBe(false);
        expect(isJoinedPrismMeasuresProblem({...data, totalVolume: data.totalVolume + data.contactArea})).toBe(false);
    }
});
