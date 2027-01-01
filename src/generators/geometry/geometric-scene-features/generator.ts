import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {GeometricSceneFeaturesProblem, SceneRelation} from '../../../types/geometric-scene-features.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {geometricSceneSites} from '../../../types/problem-guards/geometric-scene-features.ts';
import {type GeometricSceneFeaturesGeneratorConfig, GeometricSceneFeaturesGeneratorSchema, spec} from './spec.ts';

function draw(min: number, max: number): number {
    return min + Math.floor(random() * (max - min + 1));
}

function paths(relation: SceneRelation): Pick<Extract<GeometricSceneFeaturesProblem, {scene: 'street'}>, 'first' | 'second' | 'crossing'> {
    const halfWidth = draw(12, 15);
    const first = [[-halfWidth, 0], [halfWidth, 0]] as const;
    if (relation === 'parallel') {
        const height = draw(4, 7) * (random() < 0.5 ? -1 : 1);
        return {first, second: [[-halfWidth, height], [halfWidth, height]], crossing: null};
    }
    const halfHeight = draw(5, 7);
    const crossingX = draw(-4, 4);
    const tilt = relation === 'intersection' ? draw(3, 6) * (random() < 0.5 ? -1 : 1) : 0;
    return {first, second: [[crossingX - tilt, -halfHeight], [crossingX + tilt, halfHeight]], crossing: [crossingX, 0]};
}

export class GeometricSceneFeaturesGenerator implements ProblemGenerator<GeometricSceneFeaturesProblem, GeometricSceneFeaturesGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'shape';
    readonly schema = GeometricSceneFeaturesGeneratorSchema;
    readonly spec = spec;

    generate(config: GeometricSceneFeaturesGeneratorConfig): ProblemStub<GeometricSceneFeaturesProblem> {
        validateConfigFields(this.spec.generatorId, config, ['profile']);
        const profile = config.profile;
        const scene = {kind: 'geometric-scene-features', site: geometricSceneSites[draw(0, geometricSceneSites.length - 1)]!} as const;
        switch (profile) {
            case 'point': case 'line': case 'line-segment': case 'angle': case 'plane':
                return {data: {...scene, scene: 'facade', feature: profile,
                    width: draw(10, 14), height: draw(5, 7), roofRise: draw(2, 4), railLength: draw(3, 5)}};
            case 'prism': case 'cylinder':
                return {data: {...scene, scene: 'objects', feature: profile, locker: [draw(4, 6), draw(2, 3), draw(5, 7)],
                    bollard: [draw(1, 2), draw(4, 6)]}};
            case 'parallel': case 'perpendicular': case 'intersection':
                return {data: {...scene, scene: 'street', relation: profile, ...paths(profile)}};
            default:
                throw new GeneratorValidationError(this.spec.generatorId, 'Expected one supported feature or relation.');
        }
    }
}
