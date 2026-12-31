import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import {canonicalRangeProfiles} from '../../../lib/canonical-range-labels.ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema, withLabelChoices} from '../../../types/schema.ts';
import {judgmentDomain} from './domain.ts';

export const spec: GeneratorSpec<typeof ArithmeticEquationJudgmentGeneratorSchema> = {
    generatorId: 'arithmetic-equation-judgment',
    generalLabels: [
        Scope.IntegerNumbers,
        Scope.Base10,
        Scope.NumbersWithoutNegatives, Scope.TwoOperands
    ]
};

const relations = [
    [[Area.Addition, Scope.NumbersWithoutZero], 'addition-positive'],
    [[Area.Addition, Scope.NumbersWithZero], 'addition-zero'],
    [[Area.Subtraction, Scope.NumbersWithoutZero], 'subtraction-positive'],
    [[Area.Subtraction, Scope.NumbersWithZero], 'subtraction-zero']
] as const;

export const ArithmeticEquationJudgmentGeneratorSchema = {
    profile: (() => {
        const profiles = relations.flatMap(([relationLabels, relation]) => canonicalRangeProfiles
            .filter(({range}) => range.max <= 20)
            .flatMap(({labels, range}) => ([
                [Scope.SingleDigitLargestOperand, 1], [Scope.TwoDigitLargestOperand, 2]
            ] as const).map(([widthLabel, largestOperandDigits]) =>
                [[...relationLabels, ...labels, widthLabel], {relation, range, largestOperandDigits}] as const))
            .flatMap(([bundle, profile]) => {
                const total = judgmentDomain(profile).length;
                return ([1, 2] as const).flatMap(smallestOperandDigits => {
                    const refined = {...profile, smallestOperandDigits};
                    const count = judgmentDomain(refined).length;
                    const width = smallestOperandDigits === 1 ? Scope.SingleDigitSmallestOperand : Scope.TwoDigitSmallestOperand;
                    return count ? [{labels: [...bundle, width], refined, weight: count / total}] : [];
                });
            }));
        const choices = profiles.map(({labels}) => labels);
        const resolve = selectExactLabelSetMap(profiles.map(({labels, refined}) => [labels, refined] as const));
        return [[...new Set(choices.flat())], withLabelChoices(resolve, {
            kind: 'alternatives', alternatives: choices, weights: profiles.map(profile => profile.weight)
        }), choices] as const;
    })()
} as const;

export type ArithmeticEquationJudgmentGeneratorConfig = ConfigFromSchema<typeof ArithmeticEquationJudgmentGeneratorSchema>;
