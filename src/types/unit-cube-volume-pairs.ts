import type {UnitCubeVolumeProblem} from './problems.ts';

export type UnitCubeVolumeRelation = 'equal' | 'greater' | 'less';

export type UnitCubeVolumePairProblem = {
    kind: 'unit-cube-volume-pair';
    packings: readonly [left: UnitCubeVolumeProblem, right: UnitCubeVolumeProblem];
    relation: UnitCubeVolumeRelation;
};

export function unitCubeVolumeRelation(left: number, right: number): UnitCubeVolumeRelation {
    return left === right ? 'equal' : left > right ? 'greater' : 'less';
}
