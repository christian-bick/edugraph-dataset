import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {SolidModelPartsProblem} from '../../../types/problems.ts';
import {affineScalar} from '../../algebra/algebra-affine-helpers.ts';
import {makePolyhedralNetCatalogInput} from '../polyhedral-net-catalog.ts';
import {buildPolyhedralNetProblem} from '../polyhedral-net-helpers.ts';
import {type SolidModelPartsGeneratorConfig, SolidModelPartsGeneratorSchema} from './spec.ts';

const GENERATOR_ID = 'solid-model-parts';

export class SolidModelPartsGenerator implements ProblemGenerator<SolidModelPartsProblem, SolidModelPartsGeneratorConfig> {
    type: AbstractProblem['type'] = 'shape';
    schema = SolidModelPartsGeneratorSchema;

    generate(config: SolidModelPartsGeneratorConfig): ProblemStub<SolidModelPartsProblem> {
        validateConfigFields(GENERATOR_ID, config, ['parts']);
        const construction = config.parts;
        if (construction !== 'boundary' && construction !== 'filled') {
            throw new GeneratorValidationError(GENERATOR_ID, 'Choose a boundary or a complete unit-cube filling.');
        }

        const kind = 'solid-model-parts' as const;
        if (construction === 'filled') {
            const side = 3 + Math.floor(random() * 2);
            const bounds = {columns: side, rows: side, layers: side};
            const occupiedCells = Array.from({length: side ** 3}, (_, index) => ({
                column: index % side,
                row: Math.floor(index / side) % side,
                layer: Math.floor(index / side ** 2)
            }));
            return {data: {kind, construction, bounds, unitCubeEdgeLength: 1, occupiedCells}};
        }

        const scale = 1 + Math.floor(random() * 3);
        const bounds = {columns: 2 * scale, rows: 3 * scale, layers: 4 * scale};
        const polyhedron = buildPolyhedralNetProblem(makePolyhedralNetCatalogInput({
            shape: 'box', scale: affineScalar(BigInt(scale), 1n),
            lengthUnit: 'centimeters', mathematicalRelation: 'boundary-incidence'
        }));
        return {data: {kind, construction, bounds, polyhedron}};
    }
}
