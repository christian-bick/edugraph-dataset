import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {isMotifTransformationProblem} from '../../../types/problem-guards/motif-transformations.ts';
import {MotifTransformationsGenerator} from './generator.ts';
import {spec} from './spec.ts';

it.each([
    [Area.Translation, 'translation'],
    [Area.Rotation, 'rotation'],
    [Area.Reflection, 'reflection']
] as const)('selects the authored %s motion without encoding a learner action', (label, motion) => {
    setSeed(42);
    const generator = new MotifTransformationsGenerator();
    const labels = [Area.PatternRecognition, Scope.VisualGeometry, label];
    const identified = generateWithLabels(generator, [...labels, Ability.VisualRecognition]);
    setSeed(42);
    const described = generateWithLabels(generator, [...labels, Ability.SpatialInterpretation, Ability.TextualArticulation]);
    expect(identified).toEqual(described);
    expect(isMotifTransformationProblem(identified?.data)).toBe(true);
    expect(identified?.data.motion.kind).toBe(motion);
    expect(identified?.labels).toEqual([label]);
    expect(spec.generalLabels).toEqual([Area.PatternRecognition]);
});
