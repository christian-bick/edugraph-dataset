import {Area} from 'edugraph-ts';
import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {CurvedSolidVolumeProblem} from '../../../types/problems.ts';
import {CurvedSolidVolumeRelationsGeneratorSchema, type CurvedSolidVolumeRelationsGeneratorConfig} from './spec.ts';

const id = 'curved-solid-volume-relations';
const solids = {[Area.Cone]: 'cone', [Area.Cylinder]: 'cylinder', [Area.Sphere]: 'sphere'} as const;
const draw = (count: number) => Math.floor(random() * count);

export class CurvedSolidVolumeRelationsGenerator
implements ProblemGenerator<CurvedSolidVolumeProblem, CurvedSolidVolumeRelationsGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'shape';
    readonly schema = CurvedSolidVolumeRelationsGeneratorSchema;

    generate(config: CurvedSolidVolumeRelationsGeneratorConfig): ProblemStub<CurvedSolidVolumeProblem> {
        validateConfigFields(id, config, ['solid']);
        const solid = solids[config.solid as keyof typeof solids];
        if (!solid) throw new GeneratorValidationError(id, 'A cone, cylinder or sphere is required.');
        const radius = 2 + draw(7);
        const height = solid === 'sphere' ? null : 3 + draw(12);
        const offset = height === null ? 0 : draw(3) * radius / 3;
        const rawNumerator = height === null ? 4 * radius ** 3 : radius ** 2 * height;
        const divisor = solid === 'cylinder' || rawNumerator % 3 === 0 ? 1 : 3;
        return {data: {kind: id, solid, radius, height, offset,
            volumePiNumerator: divisor === 1 && solid !== 'cylinder' ? rawNumerator / 3 : rawNumerator,
            volumePiDenominator: divisor,
            givenDiameter: random() < 0.5}};
    }
}
