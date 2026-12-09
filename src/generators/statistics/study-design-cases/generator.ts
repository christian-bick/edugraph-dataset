import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {StudyDesignProblem} from '../../../types/problems.ts';
import type {StudyCase, StudyTopic} from '../../../types/study-design-problems.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {StudyDesignCasesGeneratorSchema, type StudyDesignCasesGeneratorConfig as Config} from './spec.ts';

const generatorId = 'study-design-cases';

const topics: readonly StudyTopic[] = [
    {
        population: 'all students enrolled in the district’s keyboarding course',
        treatments: ['short daily practice', 'one weekly practice session'],
        response: 'finished the timed typing exercise',
        confounder: 'previous typing experience'
    },
    {
        population: 'all members of the city’s adult language program',
        treatments: ['picture flashcards', 'word lists'],
        response: 'completed the vocabulary challenge',
        confounder: 'previous experience with the language'
    },
    {
        population: 'all participants registered in the library’s summer reading program',
        treatments: ['a daily reminder', 'a weekly reminder'],
        response: 'finished the reading challenge',
        confounder: 'usual reading time'
    }
];
function study(
    selection: StudyCase['selection'],
    assignment: StudyCase['assignment'],
    purpose: StudyCase['purpose'],
    measurement: StudyCase['measurement']
): StudyCase {
    const n = pick([12, 16, 20]),
        m = assignment === 'balanced-lottery' ? n : pick([12, 16, 20]);
    const higher = pick([0, 1] as const);
    const low = (size: number) => randomInteger(Math.ceil(size / 5), Math.floor(size / 2));
    const high = (size: number) => randomInteger(Math.ceil((size * 2) / 3), size - 1);
    return {
        selection,
        assignment,
        purpose,
        measurement,
        groupSizes: [n, m],
        successes: higher === 0 ? [high(n), low(m)] : [low(n), high(m)],
        higherGroup: higher,
        reportedClaim: pick(['association', 'cause'] as const)
    };
}
export class StudyDesignCasesGenerator implements ProblemGenerator<StudyDesignProblem, Config> {
    type: AbstractProblem['type'] = 'statistics';
    schema = StudyDesignCasesGeneratorSchema;
    generate(config: Config): ProblemStub<StudyDesignProblem> {
        validateConfigFields(generatorId, config, ['focus']);
        const focus = config.focus;
        if (focus !== 'study-types' && focus !== 'randomization' && focus !== 'association')
            throw new GeneratorValidationError(generatorId, 'Choose a study design profile.');
        const observational = study('roster-lottery', 'recorded-exposure', 'population-description', 'questionnaire');
        const experiment = study('volunteers', 'balanced-lottery', 'treatment-effect', 'questionnaire');
        const third = pick([true, false])
            ? study('roster-lottery', 'balanced-lottery', 'treatment-effect', 'completion-record')
            : study('volunteers', 'recorded-exposure', 'observed-association', 'completion-record');
        const cases = pick([
            [observational, experiment, third],
            [third, observational, experiment],
            [experiment, third, observational],
            [experiment, observational, third]
        ] as const);
        return {data: {kind: 'study-design-cases', focus, topic: pick(topics), cases}};
    }
}
export default new StudyDesignCasesGenerator();
