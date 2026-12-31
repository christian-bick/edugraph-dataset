import {vocabularyCertainSelection} from '../../../types/problem-guards/chance-process.ts';
import type {ChanceLikelihoodVocabularyProblem} from '../../../types/problems.ts';
import {event, spinner, spinnerColors, type Weights} from '../chance-process-domain.ts';

const weights = [5, 5, 5, 5] as const satisfies Weights;
const allOutcomes = [0, 1, 2, 3] as const;
export const vocabularyPossiblePairs = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]] as const;
export const vocabularyAbsentOffsets = [4, 5] as const;

/** The size of an event's outcome subset determines its qualitative status on the same spinner. */
export function vocabularyLikelihood(
    offset: number, possibleOutcomes: typeof vocabularyPossiblePairs[number], absentOffset: typeof vocabularyAbsentOffsets[number]
): ChanceLikelihoodVocabularyProblem {
    const experiment = spinner(weights, offset);
    const absentColor = spinnerColors[(offset + absentOffset) % spinnerColors.length]!.toLowerCase();
    const assignment = event(experiment, weights, 'event-b', possibleOutcomes);
    return {
        kind: 'chance-process', profile: 'interpret-likelihood', experiment, assignment, likelihood: 'near-half',
        vocabularyEvents: [
            event(experiment, weights, 'event-a', allOutcomes, vocabularyCertainSelection),
            assignment,
            event(experiment, weights, 'event-c', [], absentColor)
        ]
    };
}
