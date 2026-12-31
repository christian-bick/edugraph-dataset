import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {UnitCubeVolumePairProblem, UnitCubeVolumeProblem} from '../../../types/problems.ts';
import {unitCubeVolumeRelation} from '../../../types/unit-cube-volume-pairs.ts';
import {createUnitCubePacking} from '../unit-cube-packing.ts';
import {type UnitCubeVolumePairsGeneratorConfig, UnitCubeVolumePairsGeneratorSchema} from './spec.ts';

const id = 'unit-cube-volume-pairs';
const packings = [
    {columns: 2, rows: 3, layers: 2}, {columns: 3, rows: 2, layers: 2}, {columns: 4, rows: 3, layers: 1},
    {columns: 4, rows: 2, layers: 2}, {columns: 3, rows: 3, layers: 2}
] as const satisfies readonly UnitCubeVolumeProblem['bounds'][];
const cubeCount = ({columns, rows, layers}: UnitCubeVolumeProblem['bounds']) => columns * rows * layers;

export class UnitCubeVolumePairsGenerator implements ProblemGenerator<UnitCubeVolumePairProblem, UnitCubeVolumePairsGeneratorConfig> {
    type = 'measurement' as const;
    schema = UnitCubeVolumePairsGeneratorSchema;

    generate(config: UnitCubeVolumePairsGeneratorConfig): ProblemStub<UnitCubeVolumePairProblem> {
        validateConfigFields(id, config, ['relation']);
        const {relation} = config;
        if (relation !== 'equal' && relation !== 'greater' && relation !== 'less') {
            throw new GeneratorValidationError(id, 'Expected one of the three exact volume comparisons.');
        }
        const choices = packings.flatMap(left => packings.filter(right => left !== right
            && unitCubeVolumeRelation(cubeCount(left), cubeCount(right)) === relation).map(right => [left, right] as const));
        const [left, right] = choices[Math.floor(random() * choices.length)]!;
        return {data: {kind: 'unit-cube-volume-pair', relation,
            packings: [createUnitCubePacking(left, 'generic', true), createUnitCubePacking(right, 'generic', true)]}};
    }
}
