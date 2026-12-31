import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const interpretation = [Ability.ResultInterpretation, Ability.TextualArticulation];

export const spec: ViewSpec = {
    viewId: 'rational-difference-story',
    generalLabels: [Scope.ArabicNumerals, Scope.Base10, Ability.TextualReception, ...interpretation],
    compatibility: [
        requireTargetLabels('explain-a-signed-difference-in-its-setting', [
            Area.Subtraction, Scope.RationalNumbers, Scope.NumbersWithNegatives, ...interpretation
        ]),
        {
            id: 'admit-the-selected-subtraction-within-rational-binary-calculations',
            dependencies: [{scope: 'generator', label: Area.Subtraction}],
            predicate: labels => labels.exact('generator', Area.Subtraction)
        }
    ]
};

export const RationalDifferenceStoryViewSchema = {} as const;
export type RationalDifferenceStoryViewConfig = ConfigFromSchema<typeof RationalDifferenceStoryViewSchema>;
