import {validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ShapePatternProblem, ShapePatternTerm} from '../../../types/problems.ts';
import {type ShapePatternsGeneratorConfig, ShapePatternsGeneratorSchema} from './spec.ts';

const GENERATOR_ID = 'shape-patterns';
const SEQUENCE_LENGTH = 6;

function createGrowthParityPattern(initialSquareCount: 1 | 3): ShapePatternProblem {
    const sequence: ShapePatternTerm[] = Array.from({length: SEQUENCE_LENGTH}, (_, index) => {
        const position = index + 1;
        return {
            position,
            tokens: Array.from({length: initialSquareCount + index}, () => ({
                shape: 'square' as const,
                orientation: 0 as const
            }))
        };
    });

    return {
        patternKind: 'growth-parity',
        recurrence: {
            kind: 'add-square',
            initialSquareCount,
            squareCountIncrease: 1
        },
        sequence,
        emergentFeature: {kind: 'position-count-parity'}
    };
}

function createRotationAxisPattern(initialOrientation: 0 | 180): ShapePatternProblem {
    const orientations = [0, 90, 180, 270] as const;
    return {
        patternKind: 'rotation-axis',
        recurrence: {
            kind: 'quarter-turn-clockwise',
            initialOrientation,
            quarterTurnsPerTerm: 1
        },
        sequence: Array.from({length: SEQUENCE_LENGTH}, (_, index) => ({
            position: index + 1,
            tokens: [{shape: 'triangle', orientation: orientations[(index + initialOrientation / 90) % orientations.length]!}]
        })),
        emergentFeature: {kind: 'position-axis-parity'}
    };
}

export class ShapePatternsGenerator implements ProblemGenerator<
    ShapePatternProblem,
    ShapePatternsGeneratorConfig
> {
    type: AbstractProblem['type'] = 'shape';
    schema = ShapePatternsGeneratorSchema;

    generate(config: ShapePatternsGeneratorConfig): ProblemStub<ShapePatternProblem> | null {
        validateConfigFields(GENERATOR_ID, config, [
            'generatesPattern',
            'recognizesEmergentFeature'
        ]);
        const {generatesPattern, recognizesEmergentFeature} = config;
        const varied = generatesPattern === 'varied-recurrence';
        if (typeof recognizesEmergentFeature !== 'boolean' || (!varied && typeof generatesPattern !== 'boolean')) return null;
        if (varied ? recognizesEmergentFeature : !generatesPattern && !recognizesEmergentFeature) return null;

        const growth = random() < 0.5;
        // The extra start draw belongs only to the new profile. Legacy draws still consume one value.
        const alternateStart = varied && random() < 0.5;
        return {
            data: growth ? createGrowthParityPattern(alternateStart ? 3 : 1)
                : createRotationAxisPattern(alternateStart ? 180 : 0)
        };
    }
}
