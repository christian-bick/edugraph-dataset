import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/highschool-n-vm.ts';
import {MatrixScalarMultipleGenerator} from './generator.ts';
import {spec} from './spec.ts';

it('produces the full matrix scalar action for N-VM.C.7', () => {
    const targets = [...implementationTodos, ...activeTargets].filter(t => t.id.startsWith('N-VM.C.7-'));
    expect(targets).toHaveLength(1);
    expect(spec.generalLabels).toEqual([Area.ScalarMatrixMultiplication]);
    expect(generateWithLabels(new MatrixScalarMultipleGenerator(), targets[0]!.labels)?.data.kind).toBe('matrix-scalar-multiple');
});
