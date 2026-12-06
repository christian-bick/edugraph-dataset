import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {TrapezoidAreaDecompositionProblem} from '../../../types/problems.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {TrapezoidAreaDecompositionGeneratorSchema, type TrapezoidAreaDecompositionGeneratorConfig} from './spec.ts';

const frames = [[3, 4, 3, 1], [4, 6, 4, 1], [3, 5, 11, -1], [5, 3, 12, -1], [2, 7, 3, 1], [4, 3, 10, -1]] as const;

export class TrapezoidAreaDecompositionGenerator implements
    ProblemGenerator<TrapezoidAreaDecompositionProblem, TrapezoidAreaDecompositionGeneratorConfig> {
    type = 'shape' as const;
    schema = TrapezoidAreaDecompositionGeneratorSchema;

    generate(): ProblemStub<TrapezoidAreaDecompositionProblem> {
        const [leftWidth, rightWidth, leftHeight, slope] = frames[Math.floor(random() * frames.length)]!;
        const middleHeight = leftHeight + slope * leftWidth;
        const rightHeight = middleHeight + slope * rightWidth;
        const twiceLeftArea = leftWidth * (leftHeight + middleHeight);
        const twiceRightArea = rightWidth * (middleHeight + rightHeight);
        return {data: {
            kind: 'trapezoid-area-decomposition',
            unit: random() < 0.5 ? 'cm' : 'm',
            widths: [leftWidth, rightWidth],
            heights: [leftHeight, middleHeight, rightHeight],
            pieceAreas: [makeSignedRational(twiceLeftArea, 2), makeSignedRational(twiceRightArea, 2)],
            totalArea: makeSignedRational(twiceLeftArea + twiceRightArea, 2)
        }};
    }
}
