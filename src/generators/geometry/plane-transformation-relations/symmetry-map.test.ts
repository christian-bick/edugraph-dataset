import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {isPlaneSymmetryMapProblem, tracePlaneSymmetry} from '../../../types/problem-guards/plane-symmetry-map.ts';
import {drawSymmetryMap} from '../plane-symmetry-map.ts';
import {PlaneTransformationRelationsGenerator} from './generator.ts';

const generator = new PlaneTransformationRelationsGenerator();

it.each([[Area.Rotation, 'rotation'], [Area.Reflection, 'reflection']] as const)('draws exact %s symmetry and counterexample cases', (area, motion) => {
    const sample = generateWithLabels(generator, [Area.SymmetryRelation, area]);
    expect(sample?.data.relation).toBe('symmetry');
    expect(new Set(sample?.labels)).toEqual(new Set([Area.SymmetryRelation, area]));
    const outcomes = new Set<boolean>(), references = new Set<string | number>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const first = generator.generate({relation: 'symmetry', motionKinds: [motion]});
        setSeed(seed);
        expect(generator.generate({relation: 'symmetry', motionKinds: [motion]})).toEqual(first);
        const data = first?.data;
        expect(isPlaneSymmetryMapProblem(data)).toBe(true);
        if (!isPlaneSymmetryMapProblem(data)) throw new Error('Expected exact symmetry trial.');
        const trial = data.trials[0], map = trial.motions[0];
        const proof = tracePlaneSymmetry(trial);
        outcomes.add(proof.sameBoundary);
        references.add(map.kind === 'reflection' ? map.axis : map.quarterTurns);
        expect(proof.vertices.includes(-1)).toBe(!proof.sameBoundary);
    }
    expect(outcomes).toEqual(new Set([true, false]));
    expect(references.size).toBe(motion === 'reflection' ? 4 : 3);
});

it('rejects unknown motions and incorrect ordered image coordinates', () => {
    expect(() => drawSymmetryMap('concealed')).toThrow('one reflection or rotation');
    expect(() => drawSymmetryMap(['translation'])).toThrow('one reflection or rotation');
    const data = drawSymmetryMap(['reflection']);
    const [trial] = data.trials;
    const [source, image] = trial.stages;
    for (const invalid of [null, {...data, trials: []}, {...data, relation: 'line'},
        {...data, trials: [{...trial, stages: [source, [...image].reverse()]}]},
        {...data, trials: [{...trial, motions: [{kind: 'rotation', quarterTurns: 0}]}]}]) {
        expect(isPlaneSymmetryMapProblem(invalid)).toBe(false);
    }
});
