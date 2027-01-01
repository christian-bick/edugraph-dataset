import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {DesignSegment, GeometricDesignRelationProblem} from '../../../types/geometric-design-relations.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {type GeometricDesignRelationsGeneratorConfig, GeometricDesignRelationsGeneratorSchema, spec} from './spec.ts';

function draw(min: number, max: number): number {
    return min + Math.floor(random() * (max - min + 1));
}

export class GeometricDesignRelationsGenerator implements ProblemGenerator<GeometricDesignRelationProblem, GeometricDesignRelationsGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'shape';
    readonly schema = GeometricDesignRelationsGeneratorSchema;
    readonly spec = spec;

    generate(config: GeometricDesignRelationsGeneratorConfig): ProblemStub<GeometricDesignRelationProblem> {
        validateConfigFields(this.spec.generatorId, config, ['relation']);
        const task = config.relation;
        const delta = draw(0, 1);
        const frame = {kind: 'geometric-design-relations'} as const;
        switch (task) {
            case 'mirror': {
                const wide = draw(4, 6), narrow = draw(1, 3), height = draw(1, 3);
                return {data: {...frame, task, left: [[-wide, -height], [-narrow, 2]],
                    right: [[wide, -height], [narrow + delta, 2]]}};
            }
            case 'fit': {
                const width = draw(5, 8), height = draw(2, 4);
                return {data: {...frame, task, opening: [width, height],
                    part: draw(0, 1) ? [width + delta, height] : [height, width + delta]}};
            }
            case 'scale': {
                const width = draw(5, 8), height = draw(2, 4), centimetersPerMeter = draw(2, 4);
                return {data: {...frame, task, room: [width, height],
                    plan: [width * centimetersPerMeter, height * centimetersPerMeter + delta], centimetersPerMeter}};
            }
            case 'parallel': case 'perpendicular': {
                const run = draw(3, 5), rise = draw(1, 2) * (draw(0, 1) ? 1 : -1);
                const reference = [[-run, -rise], [run, rise]] as const;
                const proposed: DesignSegment = task === 'parallel'
                    ? [[-run, 3 - rise], [run, 3 + rise + delta]]
                    : [[rise, -run], [-rise + delta, run]];
                return {data: {...frame, task, reference, proposed}};
            }
            default:
                throw new GeneratorValidationError(this.spec.generatorId, 'Choose one supported geometric design constraint.');
        }
    }
}
