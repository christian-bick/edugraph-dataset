import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {facadeFeatures, isGeometricSceneFeaturesProblem, sceneRelations, sceneSolidFeatures} from '../../../types/problem-guards/geometric-scene-features.ts';
import {GeometricSceneFeaturesGenerator} from './generator.ts';

const generator = new GeometricSceneFeaturesGenerator();

it.each([...facadeFeatures, ...sceneSolidFeatures, ...sceneRelations])('draws truthful reproducible %s scenes', profile => {
    const sites = new Set<string>();
    for (let seed = 0; seed < 40; seed++) {
        setSeed(seed);
        const first = generator.generate({profile});
        setSeed(seed);
        expect(generator.generate({profile})).toEqual(first);
        expect(isGeometricSceneFeaturesProblem(first.data)).toBe(true);
        expect(first.data.scene === 'street' ? first.data.relation : first.data.feature).toBe(profile);
        sites.add(first.data.site);
    }
    expect(sites).toEqual(new Set(['school', 'station', 'library']));
});

it('requires a supported exact scene profile', () => {
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({profile: 'cone' as 'prism'})).toThrow(GeneratorValidationError);
});

it('rejects mislabeled crossings, coincident lines, endpoint contacts and impossible scene dimensions', () => {
    const perpendicular = {kind: 'geometric-scene-features', site: 'library', scene: 'street', relation: 'perpendicular',
        first: [[-6, 0], [6, 0]], second: [[2, -3], [2, 4]], crossing: [2, 0]} as const;
    expect(isGeometricSceneFeaturesProblem(perpendicular)).toBe(true);
    for (const data of [
        null, {kind: 'other'}, {...perpendicular, site: 'airport'}, {...perpendicular, relation: 'intersection'},
        {...perpendicular, crossing: [1, 0]}, {...perpendicular, second: [[2, 0], [2, 4]]},
        {...perpendicular, relation: 'parallel', second: perpendicular.first, crossing: null},
        {...perpendicular, second: [[2, 0], [2, 0]]}, {...perpendicular, second: ['broken', [1, 2]]},
        {...perpendicular, relation: 'unknown'}, {...perpendicular, scene: 'other'},
        {...perpendicular, scene: 'facade', feature: 'point', width: 3, height: 7, roofRise: 3, railLength: 3},
        {...perpendicular, scene: 'objects', feature: 'prism', locker: [6, 3, 5], bollard: [0, 5]}
    ]) expect(isGeometricSceneFeaturesProblem(data)).toBe(false);
});
