import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {SolidVolumeArgumentProblem} from '../../../types/solid-volume-argument-problems.ts';
import {SolidVolumeArgumentRelationsGeneratorSchema, type SolidVolumeArgumentRelationsGeneratorConfig} from './spec.ts';

export class SolidVolumeArgumentRelationsGenerator implements ProblemGenerator<SolidVolumeArgumentProblem, SolidVolumeArgumentRelationsGeneratorConfig> {
    type = 'shape' as const;
    schema = SolidVolumeArgumentRelationsGeneratorSchema;

    generate(config: SolidVolumeArgumentRelationsGeneratorConfig) {
        validateConfigFields('solid-volume-argument-relations', config, ['profile']);
        const {profile} = config;
        if (!profile) throw new GeneratorValidationError('solid-volume-argument-relations', 'Choose a volume derivation.');
        const radius = 2 + Math.floor(5 * random());
        const height = profile.solid === 'sphere' ? radius : 5 + Math.floor(10 * random());
        const baseArea = profile.solid === 'cylinder' || profile.solid === 'cone' || profile.solid === 'sphere'
            ? Math.PI * radius ** 2 : 12 + Math.floor(18 * random());
        const oblique = profile.style === 'compare' ? profile.solid !== 'sphere' : profile.solid === 'cylinder' && random() < 0.5;
        const reference = profile.solid === 'sphere' ? 'cylinder-minus-cone'
            : profile.style === 'compare' ? profile.solid
            : profile.solid === 'cylinder' ? 'prism' : 'pyramid';
        const comparison: SolidVolumeArgumentProblem['comparison'] = profile.solid === 'pyramid' && profile.style === 'derive' ? null
            : {reference, sliceHeight: height / 2};
        return {data: {...profile, radius, height, baseArea, oblique, comparison}};
    }
}
